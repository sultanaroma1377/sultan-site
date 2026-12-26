import { expect, mock, test } from 'bun:test';
import { store } from './store';

let releaseProducts: () => void = () => {};
const productsReady = new Promise<void>(resolve => { releaseProducts = resolve; });
const writes: unknown[] = [];
let failSave = false;
let releaseSave: (() => void) | undefined;
let saveGate: Promise<void> | undefined;

mock.module('@/integrations/supabase/client', () => ({ supabase: {
  from: (table: string) => {
    const query = {
      select: () => query, order: () => query, eq: () => query,
      range: async () => ({ data: [], error: null }),
      maybeSingle: async () => ({ data: table === 'storefront_settings' ? { data: { site: { name: 'SULTAN AL MISK', tagline: '', social: {}, address: '', bottleDesign: 'existing' } } } : null, error: null }),
    };
    return query;
  },
} }));
mock.module('./browser-api', () => ({
  isAdmin: async () => true,
  readShopData: async () => null,
  getAdminProducts: async () => { await productsReady; return []; },
  saveShop: async (input: unknown) => { writes.push(input); await saveGate; if (failSave) throw new Error('Offline'); },
}));
mock.module('sonner', () => ({ toast: { error: () => {} } }));

test('Admin settings wait for hydration, save the chosen bottle, and confirm failures honestly', async () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { addEventListener: () => {} } });
  const { startCloudSync, openAdminSession, saveSiteSettings, adminSignOut } = await import('./cloud-sync');
  try {
    await startCloudSync();
    let opened = false;
    const opening = openAdminSession().then(ok => { opened = ok; });
    await Promise.resolve();
    expect(opened).toBe(false);
    expect(await saveSiteSettings()).toBe(false);
    releaseProducts();
    await opening;
    expect(opened).toBe(true);
    store.set(s => ({ ...s, site: { ...s.site, bottleDesign: 'republic' } }));
    expect(await saveSiteSettings()).toBe(true);
    expect(writes.at(-1)).toMatchObject({ catalog: { site: { bottleDesign: 'republic' } } });
    failSave = true;
    expect(await saveSiteSettings()).toBe(false);
    failSave = false;

    // The Save button must include changes made while an earlier request is pending.
    saveGate = new Promise<void>(resolve => { releaseSave = resolve; });
    const earlier = saveSiteSettings();
    store.set(s => ({ ...s, site: { ...s.site, bottleDesign: 'existing' } }));
    const latest = saveSiteSettings();
    releaseSave?.();
    expect(await earlier).toBe(true);
    expect(await latest).toBe(true);
    expect(writes.at(-1)).toMatchObject({ catalog: { site: { bottleDesign: 'existing' } } });
  } finally {
    // Clear the autosave timer without making a real sign-out request.
    mock.module('./admin-client', () => ({ adminDb: () => ({ auth: { signOut: async () => {} } }) }));
    await adminSignOut();
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});