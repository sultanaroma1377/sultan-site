import { createClient } from '@supabase/supabase-js';
import { otpProofSchema, validateProofWindow, OtpSessionError, type OtpProof, type OtpSession } from './otp-session';

type Dependencies = {
  verify: (proof: OtpProof) => Promise<boolean>;
  consume: (proof: OtpProof) => Promise<boolean>;
  mint: (email: string) => Promise<OtpSession>;
};
async function verify(proof: OtpProof) {
  try {
    const response = await fetch('https://sultanalmisk.com/.netlify/functions/verify-otp', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(proof),
      redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10000),
    });
    if (response.status === 400) return false;
    if (!response.ok) throw new OtpSessionError('Code verification is temporarily unavailable.', 503);
    const body = await response.json() as { verified?: unknown };
    return body.verified === true;
  } catch (error) {
    if (error instanceof OtpSessionError) throw error;
    throw new OtpSessionError('Code verification is temporarily unavailable.', 503);
  }
}
async function consume(proof: OtpProof) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${proof.email}:${proof.token}:${proof.expiresAt}`));
  const proof_hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const result = await supabaseAdmin.from('otp_session_claims').insert({ proof_hash, expires_at: new Date(proof.expiresAt).toISOString() });
  if (result.error?.code === '23505') return false;
  if (result.error) throw new OtpSessionError('Could not open your session. Request a new code.', 503);
  // Expiry-indexed cleanup happens on actual sign-ins, without a polling job.
  await supabaseAdmin.from('otp_session_claims').delete().lt('expires_at', new Date().toISOString());
  return true;
}
async function mint(email: string): Promise<OtpSession> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  // generateLink creates missing users and issues a token WITHOUT sending an email.
  // No password, role or user ID comes from the caller.
  const link = await supabaseAdmin.auth.admin.generateLink({ type: 'magiclink', email });
  if (link.error || !link.data.properties?.hashed_token) throw new OtpSessionError('Could not sign in. Request a new code.', 503);
  const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new OtpSessionError('Sign-in is temporarily unavailable.', 503);
  // Isolated client: token exchange must not replace the shared privileged client's session.
  const auth = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  const result = await auth.auth.verifyOtp({ token_hash: link.data.properties.hashed_token, type: 'email' });
  if (result.error || !result.data.session || result.data.user?.email?.toLowerCase() !== email || !result.data.user.email_confirmed_at) {
    throw new OtpSessionError('Could not sign in. Request a new code.', 503);
  }
  return { access_token: result.data.session.access_token, refresh_token: result.data.session.refresh_token };
}
export async function exchangeOtpProof(input: unknown, dependencies: Dependencies = { verify, consume, mint }): Promise<OtpSession> {
  const parsed = otpProofSchema.safeParse(input);
  if (!parsed.success) throw new OtpSessionError('Invalid code verification request.', 400);
  const proof = parsed.data;
  validateProofWindow(proof);
  if (!await dependencies.verify(proof)) throw new OtpSessionError('Invalid or expired code.', 400);
  validateProofWindow(proof);
  if (!await dependencies.consume(proof)) throw new OtpSessionError('This code has already been used. Request a new code.', 400);
  return dependencies.mint(proof.email);
}
