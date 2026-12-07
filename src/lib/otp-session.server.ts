import { createClient } from '@supabase/supabase-js';
import { otpProofSchema, validateProofWindow, OtpSessionError, type OtpProof, type OtpSession } from './otp-session';

type Dependencies = {
  verify: (proof: OtpProof) => Promise<boolean>;
  consume: (proof: OtpProof) => Promise<boolean>;
  mint: (email: string) => Promise<OtpSession>;
};
export async function verify(proof: OtpProof) {
  try {
    const response = await fetch('https://sultanalmisk.com/.netlify/functions/verify-otp', {
      // Workers reject the `cache` option and redirect:'error', which made every check fail.
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(proof),
      redirect: 'manual', signal: AbortSignal.timeout(10000),
    });
    if (response.status === 400) return false;
    if (!response.ok) throw new OtpSessionError('Code verification is temporarily unavailable.', 503);
    const body = await response.json() as { verified?: unknown };
    return body.verified === true;
  } catch (error) {
    if (error instanceof OtpSessionError) throw error;
    console.error('OTP verifier unreachable', error);
    throw new OtpSessionError('Code verification is temporarily unavailable.', 503);
  }
}
export async function consume(proof: OtpProof) {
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
export async function mint(email: string): Promise<OtpSession> {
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

/** Resolve a typed email or username to the account's email; never returned to the caller. */
export async function resolveAccountEmail(identifier: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const value = identifier.trim().toLowerCase();
  if (value.includes('@')) return value;
  const row = await supabaseAdmin.from('customer_accounts').select('auth_user_id').eq('username', value).maybeSingle();
  if (!row.data?.auth_user_id) return null;
  const user = await supabaseAdmin.auth.admin.getUserById(row.data.auth_user_id);
  return user.data.user?.email?.toLowerCase() ?? null;
}
export async function setAccountPassword(email: string, password: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabaseAdmin.rpc('account_user_id', { account_email: email });
  if (error || !data) throw new OtpSessionError('No account found for this email.', 400);
  const updated = await supabaseAdmin.auth.admin.updateUserById(data as string, { password });
  if (updated.error) throw new OtpSessionError('Password not changed. Try another password.', 400);
}
