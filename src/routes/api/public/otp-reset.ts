import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { OtpSessionError, otpProofSchema, validateProofWindow } from '@/lib/otp-session';
const origins = new Set(['https://sultanalmisk.com', 'https://www.sultanalmisk.com', 'https://sultanalmisk.lovable.app', 'https://id-preview--8a3ef26d-7f41-430a-be7f-c1a02275cf79.lovable.app', 'http://localhost:8080']);
function cors(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin');
  return { 'Cache-Control': 'no-store', Vary: 'Origin', ...(origin && origins.has(origin) ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } : {}) };
}
const identifier = z.string().trim().min(3).max(254);
const sendSchema = z.object({ action: z.literal('send'), identifier });
const checkSchema = z.object({ action: z.literal('check'), identifier, otp: z.string(), token: z.string(), expiresAt: z.number() });
const resetSchema = z.object({ action: z.literal('reset'), identifier, otp: z.string(), token: z.string(), expiresAt: z.number(), password: z.string().min(6).max(128) });
function mask(email: string) { const [n = '', d = ''] = email.split('@'); return `${n.slice(0, 2)}${'•'.repeat(Math.max(1, n.length - 2))}@${d}`; }
// Forgot password: the email behind a username never leaves the server; the Gmail code proves ownership.
export const Route = createFileRoute('/api/public/otp-reset')({
  server: { handlers: {
    OPTIONS: ({ request }) => new Response(null, { status: 204, headers: cors(request) }),
    POST: async ({ request }) => {
      const headers = cors(request);
      const raw = await request.text();
      if (raw.length > 4096) return Response.json({ error: 'Request too large.' }, { status: 413, headers });
      let input: unknown; try { input = JSON.parse(raw); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400, headers }); }
      try {
        const h = await import('@/lib/otp-session.server');
        const send = sendSchema.safeParse(input);
        if (send.success) {
          const email = await h.resolveAccountEmail(send.data.identifier);
          if (!email) throw new OtpSessionError('No account found with this email or username.', 404);
          const r = await fetch('https://sultanalmisk.com/.netlify/functions/send-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }), redirect: 'manual', signal: AbortSignal.timeout(15000) });
          const body = await r.json().catch(() => ({})) as { token?: string; expiresAt?: number };
          if (!r.ok || !body.token || !body.expiresAt) throw new OtpSessionError('Could not send the code. Please try again.', 503);
          return Response.json({ token: body.token, expiresAt: body.expiresAt, sentTo: mask(email) }, { headers });
        }
        // Step 2: confirm the code before the new-password form is shown; the code is consumed only by the reset.
        const check = checkSchema.safeParse(input);
        if (check.success) {
          const email = await h.resolveAccountEmail(check.data.identifier);
          const proof = otpProofSchema.safeParse({ email, otp: check.data.otp, token: check.data.token, expiresAt: check.data.expiresAt });
          if (!email || !proof.success) throw new OtpSessionError('Invalid or expired code.', 400);
          validateProofWindow(proof.data);
          if (!await h.verify(proof.data)) throw new OtpSessionError('Invalid or expired code.', 400);
          return Response.json({ verified: true }, { headers });
        }
        const reset = resetSchema.safeParse(input);
        if (!reset.success) throw new OtpSessionError('Invalid request. Password needs at least 6 characters.', 400);
        const email = await h.resolveAccountEmail(reset.data.identifier);
        const proof = otpProofSchema.safeParse({ email, otp: reset.data.otp, token: reset.data.token, expiresAt: reset.data.expiresAt });
        if (!email || !proof.success) throw new OtpSessionError('Invalid or expired code.', 400);
        validateProofWindow(proof.data);
        if (!await h.verify(proof.data)) throw new OtpSessionError('Invalid or expired code.', 400);
        if (!await h.consume(proof.data)) throw new OtpSessionError('This code has already been used. Request a new code.', 400);
        try { await h.setAccountPassword(email, reset.data.password); } catch (error) { await h.release(proof.data); throw error; }
        return Response.json({ session: await h.mint(email) }, { headers });
      } catch (error) {
        if (!(error instanceof OtpSessionError)) console.error('Password reset failed', error);
        return Response.json({ error: error instanceof OtpSessionError ? error.message : 'Password reset is temporarily unavailable.' }, { status: error instanceof OtpSessionError ? error.status : 503, headers });
      }
    },
  } },
});
