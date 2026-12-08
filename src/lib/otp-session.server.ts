import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { otpProofSchema, validateProofWindow, OtpSessionError, type OtpProof, type OtpSession } from './otp-session';

type Dependencies = {
  verify: (proof: OtpProof) => Promise<boolean>;
  consume: (proof: OtpProof) => Promise<boolean>;
  mint: (email: string) => Promise<OtpSession>;
  setPassword?: (email: string, password: string) => Promise<void>;
  release?: (proof: OtpProof) => Promise<void>;
};
const passwordSchema = z.object({ password: z.string().min(6).max(128) });
async function proofHash(proof: OtpProof) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${proof.email}:${proof.token}:${proof.expiresAt}`));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
/** Frees a consumed code when the step after it failed, so the customer can retry without a new email. */
export async function release(proof: OtpProof) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  await supabaseAdmin.from('otp_session_claims').delete().eq('proof_hash', await proofHash(proof));
}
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
  const proof_hash = await proofHash(proof);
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
export async function exchangeOtpProof(input: unknown, dependencies: Dependencies = { verify, consume, mint, release, setPassword: (email, password) => setAccountPassword(email, password, true) }): Promise<OtpSession> {
  const parsed = otpProofSchema.safeParse(input);
  if (!parsed.success) throw new OtpSessionError('Invalid code verification request.', 400);
  const proof = parsed.data;
  validateProofWindow(proof);
  if (!await dependencies.verify(proof)) throw new OtpSessionError('Invalid or expired code.', 400);
  validateProofWindow(proof);
  if (!await dependencies.consume(proof)) throw new OtpSessionError('This code has already been used. Request a new code.', 400);
  // Sign-up password: only ever set for the email the code just proved, never for a caller-named account.
  const chosen = passwordSchema.safeParse(input);
  if (chosen.success && dependencies.setPassword) {
    try { await dependencies.setPassword(proof.email, chosen.data.password); }
    catch (error) { await dependencies.release?.(proof); throw error; }
  }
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
export async function setAccountPassword(email: string, password: string, createMissing = false) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabaseAdmin.rpc('account_user_id', { account_email: email });
  if (error) throw new OtpSessionError('Password could not be saved right now. Please try again.', 503);
  if (!data && !createMissing) throw new OtpSessionError('No account found for this email.', 400);
  const result = data
    ? await supabaseAdmin.auth.admin.updateUserById(data as string, { password })
    : await supabaseAdmin.auth.admin.createUser({ email, password, email_confirm: true });
  if (!result.error) return;
  // Choosing the password already in use is fine: it stays as it is.
  if (result.error.code === 'same_password') return;
  console.error('Password not saved', result.error.code, result.error.message);
  if (result.error.code === 'weak_password') throw new OtpSessionError(`This password was refused as too easy to guess: ${result.error.message}`, 400);
  throw new OtpSessionError('Password could not be saved right now. Please try again.', 503);
}
