import { createFileRoute } from '@tanstack/react-router';
import { adminCors, adminLogin, adminLoginSchema, AdminError } from '@/lib/admin-accounts.server';
import { adminAttemptRecord, type AdminAttemptResult } from '@/lib/admin-attempt';

// Admin username login against the locked admin table; one generic error for every failure.
export const Route = createFileRoute('/api/public/admin-login')({
  server: { handlers: {
    OPTIONS: ({ request }) => new Response(null, { status: 204, headers: adminCors(request) }),
    POST: async ({ request }) => {
      const headers = adminCors(request);
      const denied = () => Response.json({ error: 'Wrong username or password.' }, { status: 401, headers });
      const raw = await request.text();
      if (raw.length > 2048) return Response.json({ error: 'Request too large.' }, { status: 413, headers });
      let input: unknown; try { input = JSON.parse(raw); } catch { return denied(); }
      let result: AdminAttemptResult = 'failed';
      try {
        const parsed = adminLoginSchema.safeParse(input); if (!parsed.success) return denied();
        const session = await adminLogin(parsed.data);
        result = session ? 'success' : 'failed';
        return session ? Response.json({ session }, { headers }) : denied();
      } catch (error) {
        result = 'unavailable';
        if (!(error instanceof AdminError)) console.error('Admin login failed', error);
        return Response.json({ error: 'Sign-in is temporarily unavailable.' }, { status: 503, headers });
      } finally {
        // Only this trusted handler can report outcomes; an audit failure never blocks sign-in.
        try {
          const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
          const { error } = await supabaseAdmin.rpc('record_admin_login_attempt', adminAttemptRecord(input, request.headers.get('user-agent') ?? '', result, () => crypto.randomUUID()));
          if (error) console.error('Admin attempt recording unavailable', error.code);
        } catch { console.error('Admin attempt recording unavailable'); }
      }
    },
  } },
});
