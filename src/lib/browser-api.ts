// Browser-only data access: every call uses the public client; RLS and database functions enforce access.
import { supabase } from '@/integrations/supabase/client';
import { adminDb } from './admin-client';
import type { Customer, ConfirmedOrder, Coupon, Product } from './types';
import { productFromRow, type ProductWrite } from './product-catalog';
import { summarizeReviews } from './review-rules';
import type { ProfitAdjustments } from './profit-rules';
import { sessionEndpoint, OTP_SESSION_PATH } from './otp-session';

type Shopping = Pick<Customer, 'favorites' | 'cart' | 'addresses'>;
function fail(message: string, error: unknown): never { console.error(message, error); throw new Error((error as { message?: string })?.message || message); }

async function pages<T>(query: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>, size = 50) {
  const all: T[] = [];
  for (let offset = 0; ; offset += size) {
    const { data, error } = await query(offset, offset + size - 1);
    if (error) fail('Could not load data', error);
    all.push(...(data ?? []));
    if ((data ?? []).length < size) break;
  }
  return all;
}

export async function connectCloudCustomer(): Promise<Customer> {
  const { data, error } = await supabase.rpc('connect_customer');
  if (error) fail('Could not load your shopping account', error);
  return data as unknown as Customer;
}
export async function setCloudCustomerUsername({ data }: { data: { username: string } }) {
  const username = data.username.trim().toLowerCase();
  if (!/^[a-z0-9_.]{3,30}$/.test(username)) throw new Error('Use 3–30 letters, numbers, dots or underscores');
  const result = await supabase.rpc('set_customer_username', { new_username: username });
  if (result.error) throw new Error(result.error.code === '23505' ? 'That username is already taken' : result.error.message);
  return { username: result.data as string };
}
export async function customerState() {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Please sign in');
  const account = await supabase.from('customer_accounts').select('id,username,data').eq('auth_user_id', auth.user.id).single();
  if (account.error) fail('Could not load account', account.error);
  const orders = await supabase.rpc('read_customer_orders');
  if (orders.error) fail('Could not load orders', orders.error);
  const customer = { id: account.data.id, username: account.data.username, password: '', authManaged: true, ...(account.data.data as unknown as Shopping) } satisfies Customer;
  return { customer, orders: (orders.data ?? []) as unknown as ConfirmedOrder[] };
}
export async function saveCustomer({ data }: { data: Shopping }) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Please sign in');
  const { error } = await supabase.from('customer_accounts').update({ data: data as never }).eq('auth_user_id', auth.user.id);
  if (error) fail('Customer changes not saved', error);
  return { ok: true };
}
/** Coupons as they are saved right now, so a coupon the shop just added or removed counts immediately. */
export async function latestCoupons() {
  const { data, error } = await supabase.from('storefront_settings').select('data').eq('key', 'catalog').maybeSingle();
  if (error) fail('Could not check the coupon', error);
  const coupons = (data?.data as { coupons?: Coupon[] } | null)?.coupons;
  return Array.isArray(coupons) ? coupons : [];
}
export async function checkoutCustomer({ data }: { data: { address: unknown; receiverName: string; receiverPhone: string; receiverWhatsapp?: string; couponCode: string; razorpayPaymentId?: string } }) {
  const { data: order, error } = await supabase.rpc('checkout_order', { request: data as never });
  if (error) fail('Order not placed', error);
  return order as unknown as ConfirmedOrder;
}
export async function rateOrderItem({ data }: { data: { orderId: string; productId: string; stars: number; text: string } }) {
  const { data: order, error } = await supabase.rpc('submit_order_review', { order_id: data.orderId, product_id: data.productId, stars: data.stars, review_text: data.text });
  if (error) fail('Rating not saved', error);
  return order as unknown as ConfirmedOrder;
}
export async function productRatings(products: Product[]) {
  const { data, error } = await supabase.rpc('public_product_reviews');
  if (error) fail('Could not load ratings', error);
  const rows = (data ?? []) as unknown as { key: string; stars: number; text: string; createdAt: number; username: string }[];
  // Each row is one order's review for one perfume; shape it as orders for the shared summarizer.
  const orders = rows.map((r, i) => ({ id: String(i), customerId: '', reviews: { [r.key]: { stars: r.stars, text: r.text, createdAt: r.createdAt, username: r.username } } }) as unknown as ConfirmedOrder);
  return summarizeReviews(orders, products);
}

// ---- Admin ----
export async function isAdmin() {
  const { data: auth } = await adminDb().auth.getUser();
  if (!auth.user) return false;
  const { data } = await adminDb().from('user_roles').select('role').eq('user_id', auth.user.id).eq('role', 'admin').maybeSingle();
  return Boolean(data);
}
export async function adminCustomerActivity() {
  const customers = await pages(( a, b) => adminDb().from('customer_accounts').select('id,username,data').order('created_at', { ascending: false }).range(a, b), 500);
  const orders = await pages((a, b) => adminDb().from('customer_orders').select('data').order('created_at', { ascending: false }).range(a, b), 500);
  return { customers: customers.map(c => ({ id: c.id, username: c.username, password: '', ...(c.data as unknown as Shopping) })), orders: orders.map(o => o.data as unknown as ConfirmedOrder) };
}
export async function updateCustomerOrder({ data }: { data: { id: string; action: 'accept' | 'reject' | 'dispatch' | 'courier'; courierName?: string; courierNo?: string } }) {
  const row = await adminDb().from('customer_orders').select('data').eq('id', data.id).single();
  if (row.error) fail('Order not found', row.error);
  const cur = row.data.data as unknown as ConfirmedOrder; const now = Date.now();
  let order: ConfirmedOrder;
  if (data.action === 'accept') { if (cur.status !== 'pending' && cur.status !== 'rejected') throw new Error('Order cannot be accepted'); order = { ...cur, status: 'accepted', acceptedAt: now }; }
  else if (data.action === 'reject') { if (cur.status !== 'pending' && cur.status !== 'accepted') throw new Error('Order cannot be rejected'); order = { ...cur, status: 'rejected', rejectedAt: now }; }
  else if (data.action === 'dispatch') { if (cur.status !== 'accepted') throw new Error('Only accepted orders can be dispatched'); order = { ...cur, status: 'dispatched', dispatchedAt: now }; }
  else { if (cur.status !== 'dispatched') throw new Error('Courier details need a dispatched order'); if (!data.courierNo?.trim()) throw new Error('Enter tracking number'); order = { ...cur, courierName: data.courierName?.trim() || undefined, courierNo: data.courierNo.trim() }; }
  const result = await adminDb().from('customer_orders').update({ data: order as never }).eq('id', data.id);
  if (result.error) fail('Order not updated', result.error);
  return order;
}
export type SiteVisitor = { id: string; device: string; visitCount: number; firstSeen: string; lastSeen: string; username: string | null; adminAttempts: number; lastAdminAttempt: string | null; lastAdminUsername: string | null; lastAdminResult: string | null };
/** One page of visitors, most recent first; admins only (row access rule). */
export async function adminVisitors(from: number, size = 100) {
  const { data, error, count } = await adminDb().from('site_visitors').select('id,device,visit_count,first_seen,last_seen,admin_attempt_count,last_admin_attempt,last_admin_username,last_admin_result,customer_accounts(username)', { count: 'exact' }).order('last_seen', { ascending: false }).order('id').range(from, from + size - 1);
  if (error) fail('Could not load visitors', error);
  const rows: SiteVisitor[] = (data ?? []).map(r => ({ id: r.id, device: r.device, visitCount: r.visit_count, firstSeen: r.first_seen, lastSeen: r.last_seen, username: r.customer_accounts?.username ?? null, adminAttempts: r.admin_attempt_count, lastAdminAttempt: r.last_admin_attempt, lastAdminUsername: r.last_admin_username, lastAdminResult: r.last_admin_result }));
  return { rows, total: count ?? rows.length };
}
export async function getAdminProducts() {
  const rows = await pages((a, b) => adminDb().from('products').select('*').order('sort_order').order('id').range(a, b));
  const costs = await pages((a, b) => adminDb().from('product_costs').select('*').order('product_id').range(a, b), 1000);
  const map = new Map(costs.map(c => [c.product_id, Number(c.buying_price)]));
  return rows.map(productFromRow).map(p => ({ ...p, buyingPrice: map.get(p.id) ?? 0 }));
}
export async function readShopData<T>(key: 'sheet-config' | 'profit-adjustments', fallback: T): Promise<T> {
  const { data, error } = await adminDb().from('shop_data').select('data').eq('key', key).maybeSingle();
  if (error) fail('Could not load settings', error);
  return (data?.data as T | undefined) ?? fallback;
}
export async function writeShopData(key: 'sheet-config' | 'profit-adjustments', data: unknown) {
  const { error } = await adminDb().from('shop_data').upsert({ key, data: data as never, updated_at: new Date().toISOString() });
  if (error) fail('Settings not saved', error);
}
export const getProfitAdjustments = () => readShopData<ProfitAdjustments>('profit-adjustments', {});
export async function saveProfitAdjustments({ data }: { data: ProfitAdjustments }) { await writeShopData('profit-adjustments', data); return data; }
type AdminList = { admins: string[]; me: string };
/** Admin usernames live in a locked table; changes go through the session-checked Cloud endpoint. */
export async function adminAccounts(body: { action: 'list' } | { action: 'add'; username: string; password: string } | { action: 'remove'; username: string } | { action: 'update'; username?: string; password?: string } | { action: 'delete-customer'; customerId: string }): Promise<AdminList> {
  const { data } = await adminDb().auth.getSession();
  const res = await fetch(sessionEndpoint(window.location.origin).replace(OTP_SESSION_PATH, '/api/public/admin-accounts'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` }, body: JSON.stringify(body) });
  const out = await res.json().catch(() => ({})) as Partial<AdminList> & { error?: string };
  if (!res.ok || !out.admins) throw new Error(out.error || 'Admin settings are unavailable.');
  return { admins: out.admins, me: out.me ?? '' };
}

/** Upload embedded photos to private storage and replace them with long-lived signed links. */
/** Permanently removes a customer's account and sign-in; the Cloud endpoint rechecks the admin session. */
export async function deleteCustomer(customerId: string) { await adminAccounts({ action: 'delete-customer', customerId }); }
export async function storeCatalogImages(value: unknown, cache = new Map<string, string>()): Promise<unknown> {
  if (typeof value === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(value)) {
    const mime = value.slice(5, value.indexOf(';'));
    const body = value.slice(value.indexOf(',') + 1);
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body)))).map(b => b.toString(16).padStart(2, '0')).join('');
    const path = `${hash}.${mime.split('/')[1]}`;
    const cached = cache.get(path); if (cached) return cached;
    const bytes = Uint8Array.from(atob(body), c => c.charCodeAt(0));
    const up = await adminDb().storage.from('catalog-images').upload(path, bytes, { contentType: mime, upsert: true });
    if (up.error) fail('Could not save product photo', up.error);
    const signed = await adminDb().storage.from('catalog-images').createSignedUrl(path, 10 * 365 * 86400);
    if (signed.error) fail('Could not publish product photo', signed.error);
    cache.set(path, signed.data.signedUrl); return signed.data.signedUrl;
  }
  if (Array.isArray(value)) { const out = []; for (const v of value) out.push(await storeCatalogImages(v, cache)); return out; }
  if (value && typeof value === 'object') { const out: Record<string, unknown> = {}; for (const [k, v] of Object.entries(value)) out[k] = await storeCatalogImages(v, cache); return out; }
  return value;
}
export async function saveShop(input: { catalog: { site: unknown; carousel: unknown; coupons: unknown }; sheetSync: Record<string, unknown>; productChanges: { upserts: ProductWrite[]; removedIds: string[] } }) {
  const cache = new Map<string, string>();
  const upserts = await storeCatalogImages(input.productChanges.upserts, cache) as ProductWrite[];
  const catalog = await storeCatalogImages(input.catalog, cache) as typeof input.catalog;
  const { apiKey: _a, sheetId: _s, ...sheetSync } = await storeCatalogImages(input.sheetSync, cache) as Record<string, unknown>;
  if (upserts.length || input.productChanges.removedIds.length) {
    const r = await adminDb().rpc('apply_product_changes', { upserts: upserts as never, removed_ids: input.productChanges.removedIds });
    if (r.error) fail('Products not saved', r.error);
  }
  await writeShopData('sheet-config', sheetSync);
  const variants = Array.isArray(sheetSync['variants']) ? sheetSync['variants'] as { label: string; image?: string }[] : [];
  const published = await adminDb().from('storefront_settings').upsert({ key: 'catalog', data: { ...catalog, sizes: variants.map(v => ({ label: v.label, image: v.image ?? null })) } as never });
  if (published.error) fail('Shop details not saved', published.error);
  return { upserts, catalog, sheetSync };
}
