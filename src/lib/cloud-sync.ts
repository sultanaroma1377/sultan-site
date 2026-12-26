import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { store } from './store';
import { adminDb } from './admin-client';
import { sessionEndpoint, OTP_SESSION_PATH } from './otp-session';
import { saveShop, getAdminProducts, isAdmin, readShopData } from './browser-api';
import { productChanges, productFromRow, productToRow, type ProductWrite } from './product-catalog';
import type { Product, SiteSettings, CarouselSlide, Coupon } from './types';
import type { EcoVariant } from './sheet-mapping';

let applyingRemote = false;
let started = false;
let loaded = false;
let saving = false;
let pendingSave: Promise<boolean> | undefined;
let dirty = false;
let baseline: ProductWrite[] = [];
let initialLoad: Promise<void> | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
// Admin writes run only after a signed-in account passes the admin role check; RLS enforces it again.
let adminActive = false;
function creds() { return adminActive; }
function snapshot() {
  const s = store.get();
  return { catalog: { site: s.site, carousel: s.carousel, coupons: s.coupons },
    sheetSync: { ...s.sheetSync, apiKey: '', sheetId: '' },
    rows: s.products.map((p, i) => productToRow(p, s.sheetSync.variants ?? [], i)) };
}
function pushNow(): Promise<boolean> {
  if (pendingSave) return pendingSave;
  if (!creds() || !loaded) return Promise.resolve(false);
  saving = true;
  dirty = false;
  const next = snapshot();
  pendingSave = (async () => {
  try {
    await saveShop({ catalog: next.catalog, sheetSync: next.sheetSync, productChanges: productChanges(baseline, next.rows) });
    baseline = next.rows;
    return true;
  } catch {
    toast.error('Changes not saved online', { description: 'Check your connection and try again.' });
    return false;
  } finally {
    saving = false;
    pendingSave = undefined;
    if (dirty) schedulePush();
  }
  })();
  return pendingSave;
}
function schedulePush() { dirty = true; clearTimeout(timer); timer = setTimeout(() => void pushNow(), 700); }

/** Confirm the latest settings online, including edits made during an earlier save. */
export async function saveSiteSettings() {
  clearTimeout(timer);
  if (saving) await pendingSave;
  clearTimeout(timer);
  return pushNow();
}

/** Public reads never depend on customer sessions, admin credentials or Sheets. */
export async function loadPublicProducts(onPage?: (soFar: Product[]) => void) {
  const products: Product[] = [];
  // Small pages avoid database timeouts for legacy embedded size photos.
  for (let offset = 0; ; offset += 50) {
    let result = await supabase.from('products').select('*').order('sort_order').order('id').range(offset, offset + 49);
    for (let attempt = 0; result.error && attempt < 2; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 300 * (attempt + 1)));
      result = await supabase.from('products').select('*').order('sort_order').order('id').range(offset, offset + 49);
    }
    const { data, error } = result;
    if (error) throw error;
    products.push(...data.map(productFromRow));
    onPage?.([...products]);
    if (data.length < 50) break;
  }
  return products;
}
async function loadStorefront() {
  // Independent requests: failure to load shop details cannot hide the products.
  const [products, settings] = await Promise.allSettled([
    loadPublicProducts(soFar => {
      // Show each page as it arrives; catalog stays 'loading' so writes wait for the full list.
      applyingRemote = true;
      try { store.set(s => ({ ...s, products: soFar })); } finally { applyingRemote = false; }
    }),
    supabase.from('storefront_settings').select('data').eq('key', 'catalog').maybeSingle().then(({ data, error }) => { if (error) throw error; return data?.data; }),
  ]);
  applyingRemote = true;
  try {
    const remote = settings.status === 'fulfilled' ? settings.value as unknown as { site?: SiteSettings; carousel?: CarouselSlide[]; coupons?: Coupon[]; sizes?: { label: string; image?: string }[] } | null : null;
    store.set(s => ({ ...s,
      catalogStatus: products.status === 'fulfilled' ? 'ready' : 'error',
      ...(products.status === 'fulfilled' ? { products: products.value } : {}),
      ...(remote?.site ? { site: remote.site } : {}), ...(remote?.carousel ? { carousel: remote.carousel } : {}), ...(remote?.coupons ? { coupons: remote.coupons } : {}),
      ...(remote?.sizes ? { sheetSync: { ...s.sheetSync, variants: remote.sizes.map(v => ({ label: v.label, oilMl: 0, packagingCost: 0, ...(v.image ? { image: v.image } : {}) })) } } : {}),
    }));
    if (products.status === 'fulfilled') { baseline = snapshot().rows; loaded = true; }
  } finally { applyingRemote = false; }
  if (products.status === 'rejected') toast.error('Could not load the latest shop content');
}
export async function startCloudSync() {
  if (started || typeof window === 'undefined') return;
  started = true;
  let last = '';
  store.subscribe(() => {
    const next = JSON.stringify(snapshot());
    const changed = next !== last; last = next;
    if (changed && !applyingRemote && creds()) schedulePush();
  });
  window.addEventListener('online', () => { if (!loaded) void loadStorefront(); else if (creds()) void pushNow(); });
  initialLoad = loadStorefront();
  await initialLoad;
}
/** Username + password checked against the locked admin table by the Cloud endpoint, then the admin role check. */
export async function adminSignIn(username: string, password: string) {
  const { adminAttemptVisitorId } = await import('./visitor-tracking');
  const res = await fetch(sessionEndpoint(window.location.origin).replace(OTP_SESSION_PATH, '/api/public/admin-login'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password, visitorId: adminAttemptVisitorId() }) });
  if (res.status === 401) return false;
  const body = await res.json().catch(() => ({})) as { session?: { access_token: string; refresh_token: string } };
  if (!res.ok || !body.session) throw new Error('Sign-in unavailable');
  const { error } = await adminDb().auth.setSession(body.session);
  if (error) return false;
  if (await openAdminSession()) return true;
  await adminDb().auth.signOut();
  return false;
}
export async function openAdminSession() {
  if (!await isAdmin()) return false;
  clearTimeout(timer);
  const sheet = await readShopData<Record<string, unknown> | null>('sheet-config', null).catch(() => null);
  applyingRemote = true;
  try {
    store.set(s => ({ ...s, catalogStatus: "loading",
      ...(sheet ? { sheetSync: { ...(sheet as unknown as typeof s.sheetSync), apiKey: s.sheetSync.apiKey, sheetId: s.sheetSync.sheetId } } : {}),
    }));
  } finally { applyingRemote = false; }
  // Do not expose editable settings until hydration finishes and writes are enabled.
  // Otherwise early edits are overwritten by the public load or silently skipped.
  await initialLoad;
  const products = await getAdminProducts();
  applyingRemote = true;
  try { store.set(s => ({ ...s, products, catalogStatus: 'ready' })); baseline = snapshot().rows; loaded = true; adminActive = true; }
  finally { applyingRemote = false; }
  return true;
}
export async function adminSignOut() { adminActive = false; clearTimeout(timer); await adminDb().auth.signOut(); }
