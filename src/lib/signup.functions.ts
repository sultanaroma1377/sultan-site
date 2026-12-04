import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { signupEmail, signupDetails, requireVerifiedEmail } from './signup-rules';

export const getEmailSettings = createServerFn({ method: 'GET' }).handler(async () => {
  const h = await import('./customer.server'); await h.requireSession(true); const sb = await h.database();
  const settings = await sb.from('shop_data').select('data').eq('key','email-settings').maybeSingle();
  if (settings.error) throw new Error('Could not load email settings');
  const gmail = await import('./gmail.server');
  return { sender: await gmail.gmailSender(), enabled: (settings.data?.data as { enabled?: boolean } | undefined)?.enabled ?? false };
});
export const saveEmailSettings = createServerFn({ method: 'POST' }).inputValidator(d => z.object({ enabled: z.boolean() }).parse(d)).handler(async ({ data }) => {
  const h = await import('./customer.server'); await h.assertWriteOrigin(); await h.requireSession(true); const sb = await h.database();
  const { gmailSender } = await import('./gmail.server'); const sender = await gmailSender();
  const saved = await sb.from('shop_data').upsert({ key:'email-settings', data:{ sender, enabled:data.enabled } });
  if (saved.error) throw new Error('Email settings not saved');
  return { sender, enabled:data.enabled };
});
export const sendSignupOtp = createServerFn({ method: 'POST' }).inputValidator(d => z.object({ email:signupEmail }).parse(d)).handler(async ({ data }) => {
  const h = await import('./customer.server'); await h.assertWriteOrigin(); const sb = await h.database();
  const settings = await sb.from('shop_data').select('data').eq('key','email-settings').maybeSingle();
  if (!(settings.data?.data as { enabled?: boolean } | undefined)?.enabled) throw new Error('Signup email delivery is not enabled. Please contact the shop.');
  // Hosted Auth issues and verifies the OTP; generateLink does not send built-in emails.
  const generated = await sb.auth.admin.generateLink({ type:'signup', email:data.email, password:crypto.randomUUID()+crypto.randomUUID() });
  if (generated.error) throw new Error('Could not send a signup code. If you already have an account, log in.');
  const { sendSignupCode } = await import('./gmail.server');
  await sendSignupCode(data.email, generated.data.properties.email_otp);
  return { sent:true };
});
export const verifySignupOtp = createServerFn({ method:'POST' }).inputValidator(d => z.object({ email:signupEmail, code:z.string().trim().regex(/^\d{6,8}$/) }).parse(d)).handler(async ({ data }) => {
  const h = await import('./customer.server'); await h.assertWriteOrigin(); const sb = await h.database();
  const result = await sb.auth.verifyOtp({ email:data.email, token:data.code, type:'signup' });
  if (result.error || !result.data.session || !result.data.user?.email_confirmed_at) throw new Error('Invalid or expired code. Request a new code and try again.');
  const { setCookie } = await import('@tanstack/react-start/server');
  setCookie('signup_verified', JSON.stringify({ access_token:result.data.session.access_token, refresh_token:result.data.session.refresh_token }), { httpOnly:true, secure:true, sameSite:'none', path:'/', maxAge:600 });
  return { verified:true };
});
export const completeSignup = createServerFn({ method:'POST' }).inputValidator(d => signupDetails.parse(d)).handler(async ({ data }) => {
  const h = await import('./customer.server'); await h.assertWriteOrigin();
  const { getCookie, deleteCookie } = await import('@tanstack/react-start/server');
  const raw = getCookie('signup_verified'); if (!raw) throw new Error('Verify your email before creating your account');
  const session = z.object({ access_token:z.string(), refresh_token:z.string() }).parse(JSON.parse(raw));
  const sb = await h.database(); const identity = await sb.auth.getUser(session.access_token);
  const user = identity.data.user;
  requireVerifiedEmail(user?.email, Boolean(user?.email_confirmed_at));
  if (identity.error || !user) throw new Error('Verification expired. Please start again.');
  const taken = await sb.from('customer_accounts').select('auth_user_id').eq('username',data.username).maybeSingle();
  if (taken.error || (taken.data && taken.data.auth_user_id !== user.id)) throw new Error('That username is already taken');
  const account = await sb.from('customer_accounts').upsert({ auth_user_id:user.id, username:data.username, password_hash:await h.passwordHash(crypto.randomUUID()) }, { onConflict:'auth_user_id' }).select('id').single();
  if (account.error) throw new Error('That username is already taken');
  const updated = await sb.auth.admin.updateUserById(user.id,{ password:data.password });
  if (updated.error) throw new Error(updated.error.message);
  await h.issueSession(account.data.id);
  deleteCookie('signup_verified',{ path:'/',secure:true,sameSite:'none' });
  return session;
});
