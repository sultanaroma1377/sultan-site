// Admin sessions live only in this tab's memory: never persisted, and never replace the remembered customer login.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

let client: SupabaseClient<Database> | undefined;
export function adminDb(): SupabaseClient<Database> {
  if (client) return client;
  const url = import.meta.env['VITE_SUPABASE_URL'] as string;
  const key = import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'] as string;
  client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'sultan-admin-memory' },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      // New publishable keys are opaque strings, not bearer tokens.
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  return client;
}
