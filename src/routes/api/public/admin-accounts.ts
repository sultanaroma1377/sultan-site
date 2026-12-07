import { createFileRoute } from '@tanstack/react-router';
import { adminAction, adminActionSchema, adminCors, AdminError } from '@/lib/admin-accounts.server';

// Admin list management; every call rechecks the caller's admin session on the server.
export const Route = createFileRoute('/api/public/admin-accounts')({
  server: { handlers: {
    OPTIONS: ({ request }) => new Response(null, { status: 204, headers: adminCors(request) }),
    POST: async ({ request }) => {
      const headers = adminCors(request);
      const raw = await request.text();
      if (raw.length > 2048) return Response.json({ error: 'Request too large.' }, { status: 413, headers });
      let input: unknown; try { input = JSON.parse(raw); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400, headers }); }
      const parsed = adminActionSchema.safeParse(input);
      if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? 'Invalid request.' }, { status: 400, headers });
      const bearer = request.headers.get('Authorization');
      try {
        return Response.json(await adminAction(bearer?.startsWith('Bearer ') ? bearer.slice(7) : null, parsed.data), { headers });
      } catch (error) {
        if (error instanceof AdminError) return Response.json({ error: error.message }, { status: error.status, headers });
        console.error('Admin account change failed', error);
        return Response.json({ error: 'Admin settings are temporarily unavailable.' }, { status: 503, headers });
      }
    },
  } },
});
