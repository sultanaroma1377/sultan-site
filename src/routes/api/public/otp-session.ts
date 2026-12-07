import { createFileRoute } from '@tanstack/react-router';
import { OtpSessionError } from '@/lib/otp-session';
const origins = new Set(['https://sultanalmisk.com', 'https://www.sultanalmisk.com', 'https://sultanalmisk.lovable.app', 'https://id-preview--8a3ef26d-7f41-430a-be7f-c1a02275cf79.lovable.app', 'http://localhost:8080']);
function cors(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin');
  return {
    'Cache-Control': 'no-store', Vary: 'Origin',
    ...(origin && origins.has(origin) ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } : {}),
  };
}
export const Route = createFileRoute('/api/public/otp-session')({
  server: { handlers: {
    OPTIONS: ({ request }) => new Response(null, { status: 204, headers: cors(request) }),
    POST: async ({ request }) => {
      const headers = cors(request);
      const origin = request.headers.get('Origin');
      if (origin && !origins.has(origin) && origin !== new URL(request.url).origin) return Response.json({ error: 'Origin not allowed.' }, { status: 403, headers });
      // Origin checks are not authentication: exchangeOtpProof independently validates the Gmail proof.
      const raw = await request.text();
      if (raw.length > 4096) return Response.json({ error: 'Request too large.' }, { status: 413, headers });
      let input: unknown;
      try { input = JSON.parse(raw); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400, headers }); }
      try {
        const { exchangeOtpProof } = await import('@/lib/otp-session.server');
        const session = await exchangeOtpProof(input);
        return Response.json({ session }, { headers });
      } catch (error) {
        return Response.json({ error: error instanceof OtpSessionError ? error.message : 'Sign-in is temporarily unavailable.' }, { status: error instanceof OtpSessionError ? error.status : 503, headers });
      }
    },
  } },
});
