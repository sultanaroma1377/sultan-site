import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { ProductWrite } from "./product-catalog";

type Creds = { username: string; password: string };
type Admin = { username: string; password: string };
type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function readRow(key: string) {
  const sb = await db();
  const { data, error } = await sb.from("shop_data").select("data").eq("key", key).maybeSingle();
  if (error) throw new Error(error.message);
  return (data?.data ?? null) as { [k: string]: Json } | null;
}

async function writeRow(key: string, data: unknown) {
  const sb = await db();
  const { error } = await sb.from("shop_data").upsert({ key, data: data as never, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

async function checkAdmin(c: Creds) {
  const priv = await readRow("private");
  const admins = (priv?.admins as unknown as Admin[] | undefined) ?? [];
  const admin = admins.find(a => a.username === c.username.trim());
  const { passwordHash } = await import('./customer.server');
  const hashed = admin?.password.startsWith('pbkdf2:') ? admin.password.slice(7) : null;
  const ok = Boolean(admin && (hashed ? await passwordHash(c.password, hashed.split(':')[0]) === hashed : admin.password === c.password));
  if (ok && admin && !hashed && priv) {
    const secured = await Promise.all(admins.map(async a => ({ username: a.username, password: a.password.startsWith('pbkdf2:') ? a.password : `pbkdf2:${await passwordHash(a.password)}` })));
    priv['admins'] = secured;
    await writeRow('private', priv);
  }
  return { ok, priv };
}

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d: Creds) => d)
  .handler(async ({ data }) => {
    const { ok, priv } = await checkAdmin(data);
    if (!ok) return { ok: false as const };
    const { issueSession } = await import('./customer.server');
    await issueSession(null, true, data.username.trim());
    return { ok: true as const, admins: ((priv?.admins as unknown as Admin[] | undefined) ?? []).map(a => ({ username: a.username, password: "" })), sheetSync: (priv?.sheetSync as { [k: string]: Json } | undefined) ?? null };
  });

const productWriteSchema = z.object({
  id: z.string().min(1).max(200), name: z.string().min(1).max(500), price: z.number().finite().nonnegative(),
  description: z.string().nullable(), category: z.string().nullable(), image_url: z.string().nullable(),
  size_image_url: z.string().nullable(), parent_id: z.string().nullable(), base_name: z.string().nullable(),
  variant_label: z.string().nullable(), in_stock: z.boolean(), sort_order: z.number().int(), buying_price: z.number().finite().nonnegative().optional(),
});
export const saveShop = createServerFn({ method: "POST" })
  .inputValidator((d: { creds: Creds; catalog: { [k: string]: Json }; admins: Admin[]; sheetSync: { [k: string]: Json }; productChanges: { upserts: ProductWrite[]; removedIds: string[] } }) => ({ ...d, productChanges: z.object({ upserts: z.array(productWriteSchema), removedIds: z.array(z.string()) }).parse(d.productChanges) }))
  .handler(async ({ data }) => {
    const { assertWriteOrigin } = await import('./customer.server');
    await assertWriteOrigin();
    const { requireSession } = await import('./customer.server');
    await requireSession(true);
    const priv = await readRow('private');
    const sb = await db();
    const { storeCatalogImages } = await import('./catalog-media.server');
    data = { ...data, productChanges: { ...data.productChanges, upserts: await storeCatalogImages(data.productChanges.upserts) as typeof data.productChanges.upserts }, catalog: await storeCatalogImages(data.catalog) as typeof data.catalog, sheetSync: await storeCatalogImages(data.sheetSync) as typeof data.sheetSync };
    const result = await sb.rpc('apply_product_changes', { upserts: data.productChanges.upserts as never, removed_ids: data.productChanges.removedIds });
    if (result.error) throw new Error('Products not saved');
    const { products: _products, ...catalog } = data.catalog;
    const { apiKey: _apiKey, sheetId: _sheetId, ...sheetSync } = data.sheetSync;
    await writeRow("catalog", catalog);
    const previousAdmins = (priv?.['admins'] ?? []) as unknown as Admin[];
    const { passwordHash } = await import('./customer.server');
    const admins = await Promise.all(data.admins.map(async a => {
      const existing = previousAdmins.find(p => p.username === a.username);
      if (!a.password && existing) return existing;
      if (!a.password) throw new Error('Enter a password for the new admin');
      return { username: a.username.trim(), password: `pbkdf2:${await passwordHash(a.password)}` };
    }));
    if (!admins.length) throw new Error('At least one admin is required');
    await writeRow("private", { admins, sheetSync });
    const kept = admins.map(a => a.username);
    const revoke = sb.from('shop_sessions').delete().eq('is_admin', true);
    const revoked = await (kept.length ? revoke.not('admin_username', 'in', `(${kept.map(u => `"${u.replace(/"/g, '')}"`).join(',')})`) : revoke);
    if (revoked.error) throw new Error('Admin access not updated');
    const variants = Array.isArray(sheetSync['variants']) ? sheetSync['variants'] : [];
    const sizes = variants.map(v => { const size = v as { [k: string]: Json }; return { label: size['label'], image: size['image'] ?? null }; });
    const published = await sb.from('storefront_settings').upsert({ key: 'catalog', data: { site: catalog['site'], carousel: catalog['carousel'], coupons: catalog['coupons'], sizes } as never });
    if (published.error) throw new Error('Shop details not saved');
    return { ok: true };
  });

export const getAdminProducts = createServerFn({ method: 'GET' }).handler(async () => {
  const h = await import('./customer.server'); await h.requireSession(true);
  return (await import('./catalog.server')).readCatalogProducts(true);
});
export const optimizeCatalogPhotos = createServerFn({ method: 'POST' }).handler(async () => {
  const h = await import('./customer.server'); await h.assertWriteOrigin(); await h.requireSession(true);
  const sb = await db(); const { storeCatalogImages } = await import('./catalog-media.server');
  const cache = new Map<string, string>();
  const priv = await readRow('private');
  if (priv) await writeRow('private', await storeCatalogImages(priv, cache));
  const settings = await sb.from('storefront_settings').select('*').eq('key', 'catalog').single();
  if (settings.error) throw new Error('Could not load shop settings');
  const safe = await storeCatalogImages(settings.data.data, cache);
  const updated = await sb.from('storefront_settings').update({ data: safe as never }).eq('key', 'catalog');
  if (updated.error) throw new Error('Could not update photos');
  let count = 0;
  for (let offset = 0; ; offset += 50) {
    const rows = await sb.from('products').select('*').order('id').range(offset, offset+49);
    if (rows.error) throw new Error('Could not load photos');
    for (const row of rows.data) {
      if (!row.image_url?.startsWith('data:') && !row.size_image_url?.startsWith('data:')) continue;
      const next = await storeCatalogImages({ image_url: row.image_url, size_image_url: row.size_image_url }, cache);
      const saved = await sb.from('products').update(next as never).eq('id', row.id);
      if (saved.error) throw new Error('Could not update photo');
      count++;
    }
    if (rows.data.length < 50) break;
  }
  return { count };
});
