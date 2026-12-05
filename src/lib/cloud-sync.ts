import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { store } from './store';
import { adminLogin, saveShop, getAdminProducts } from './cloud.functions';
import { productChanges, productFromRow, productToRow, type ProductWrite } from './product-catalog';
import type { Product, SiteSettings, CarouselSlide, Coupon } from './types';
import type { EcoVariant } from './sheet-mapping';

const CREDS_KEY = 'sultan_admin_session';
let applyingRemote = false;
let started = false;
let loaded = false;
let saving = false;
let dirty = false;
let baseline: ProductWrite[] = [];
let initialLoad: Promise<void> | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
function creds(): { username: string; password: string } | null {
  try { return JSON.parse(sessionStorage.getItem(CREDS_KEY) ?? 'null'); } catch { return null; }
}
function snapshot() {
  const s = store.get();
  return { catalog: { site: s.site, carousel: s.carousel, coupons: s.coupons }, admins: s.admins,
    sheetSync: { ...s.sheetSync, apiKey: '', sheetId: '' },
    rows: s.products.map((p, i) => productToRow(p, s.sheetSync.variants ?? [], i)) };
}
async function pushNow() {
  const c = creds();
  if (!c || !loaded || saving) return;
  saving = true;
  dirty = false;
  const next = snapshot();
  try {
    await saveShop({ data: { creds: c, catalog: next.catalog, admins: next.admins, sheetSync: next.sheetSync, productChanges: productChanges(baseline, next.rows) } as never });
    baseline = next.rows;
  } catch {
    toast.error('Changes not saved online', { description: 'Check your connection and try again.' });
  } finally {
    saving = false;
    if (dirty) schedulePush();
  }
}
function schedulePush() { dirty = true; clearTimeout(timer); timer = setTimeout(() => void pushNow(), 700); }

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
export async function adminSignIn(username: string, password: string) {
  const res = await adminLogin({ data: { username, password } });
  if (!res.ok) return false;
  clearTimeout(timer);
  sessionStorage.setItem(CREDS_KEY, JSON.stringify({ username: username.trim(), password }));
  applyingRemote = true;
  try {
    store.set(s => ({ ...s, catalogStatus: "loading",
      ...(res.admins ? { admins: res.admins } : {}),
      ...(res.sheetSync ? { sheetSync: { ...(res.sheetSync as unknown as typeof s.sheetSync), apiKey: s.sheetSync.apiKey, sheetId: s.sheetSync.sheetId } } : {}),
    }));
  } finally { applyingRemote = false; }
  void (async () => {
    await initialLoad;
    const products = await getAdminProducts();
    applyingRemote = true;
    try { store.set(s => ({ ...s, products, catalogStatus: 'ready' })); baseline = snapshot().rows; loaded = true; }
    finally { applyingRemote = false; }
  })().catch(() => toast.error('Could not load admin products'));
  return true;
}
