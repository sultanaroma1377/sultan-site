import { database, digest } from './customer.server';

/** Convert embedded images once; visitors download photos separately from catalog JSON. */
export async function storeCatalogImages(value: unknown, cache = new Map<string, string>()): Promise<unknown> {
  if (typeof value === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(value)) {
    const comma = value.indexOf(',');
    const mime = value.slice(5, value.indexOf(';'));
    const body = value.slice(comma + 1);
    const path = `${await digest(body)}.${mime.split('/')[1]}`;
    const cached = cache.get(path);
    if (cached) return cached;
    const sb = await database();
    const bytes = Uint8Array.from(atob(body), c => c.charCodeAt(0));
    const upload = await sb.storage.from('catalog-images').upload(path, bytes, { contentType: mime, upsert: true });
    if (upload.error) throw new Error('Could not save product photo');
    // This workspace blocks public buckets. Scoped, read-only photo URLs expose no account credentials.
    const signed = await sb.storage.from('catalog-images').createSignedUrl(path, 10 * 365 * 86400);
    if (signed.error) throw new Error('Could not publish product photo');
    const url = signed.data.signedUrl.replace(process.env['SUPABASE_URL'] ?? '\u0000', import.meta.env['VITE_SUPABASE_URL'] ?? process.env['SUPABASE_URL'] ?? '');
    cache.set(path, url);
    return url;
  }
  if (Array.isArray(value)) {
    const result = [];
    for (const item of value) result.push(await storeCatalogImages(item, cache));
    return result;
  }
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) result[key] = await storeCatalogImages(item, cache);
    return result;
  }
  return value;
}
