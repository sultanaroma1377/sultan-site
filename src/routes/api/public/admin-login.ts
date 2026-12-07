import { createFileRoute } from '@tanstack/react-router';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
const origins = new Set(['https://sultanalmisk.com', 'https://www.sultanalmisk.com', 'https://sultanalmisk.lovable.app', 'https://id-preview--8a3ef26d-7f41-430a-be7f-c1a02275cf79.lovable.app', 'http://localhost:8080']);
function cors(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin');
  return { 'Cache-Control': 'no-store', Vary: 'Origin', ...(origin && origins.has(origin) ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } : {}) };
}
const schema = z.object({ username: z.string().trim().toLowerCase().min(3).max(30), password: z.string().min(1).max(128) });
// Admin username login: the email behind the username stays on the server; one generic error for every failure.
export const Route = createFileRoute('/api/public/admin-login')({
  server: { handlers: {
    OPTIONS: ({ request }) => new Response(null, { status: 204, headers: cors(request) }),
    POST: async ({ request }) => {
      const headers = cors(request);
      const denied = () => Response.json({ error: 'Wrong username or password.' }, { status: 401, headers });
      const raw = await request.text();
      if (raw.length > 2048) return Response.json({ error: 'Request too large.' }, { status: 413, headers });
      let input: unknown; try { input = JSON.parse(raw); } catch { return denied(); }
      const parsed = schema.safeParse(input); if (!parsed.success) return denied();
      try {
        const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
        const acct = await supabaseAdmin.from('customer_accounts').select('auth_user_id').eq('username', parsed.data.username).maybeSingle();
        const userId = acct.data?.auth_user_id; if (!userId) return denied();
        const role = await supabaseAdmin.from('user_roles').select('role').eq('user_id', userId).eq('role', 'admin').maybeSingle();
        if (!role.data) return denied();
        const user = await supabaseAdmin.auth.admin.getUserById(userId);
        const email = user.data.user?.email; if (!email) return denied();
        const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
        if (!url || !key) throw new Error('Missing config');
        const auth = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
          global: { fetch: (i, init) => { const h = new Headers(init?.headers); if (key.startsWith('sb_') && h.get('Authorization') === `Bearer ${key}`) h.delete('Authorization'); h.set('apikey', key); return fetch(i, { ...init, headers: h }); } } });
        const signed = await auth.auth.signInWithPassword({ email, password: parsed.data.password });
        if (signed.error || !signed.data.session) return denied();
        return Response.json({ session: { access_token: signed.data.session.access_token, refresh_token: signed.data.session.refresh_token } }, { headers });
      } catch (error) { console.error('Admin login failed', error); return Response.json({ error: 'Sign-in is temporarily unavailable.' }, { status: 503, headers }); }
    },
  } },
});
