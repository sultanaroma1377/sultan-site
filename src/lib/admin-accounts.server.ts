import { z } from 'zod';
import { adminPasswordMatches, hashAdminPassword } from './admin-password';
import { mint } from './otp-session.server';

const origins = new Set(['https://sultanalmisk.com', 'https://www.sultanalmisk.com', 'https://sultanalmisk.lovable.app', 'https://id-preview--8a3ef26d-7f41-430a-be7f-c1a02275cf79.lovable.app', 'http://localhost:8080']);
export function adminCors(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin');
  return { 'Cache-Control': 'no-store', Vary: 'Origin', ...(origin && origins.has(origin) ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' } : {}) };
}
export class AdminError extends Error { constructor(message: string, public status = 400) { super(message); } }
const username = z.string().trim().toLowerCase().min(3, 'Username needs at least 3 characters').max(30).regex(/^[a-z0-9._-]+$/, 'Username can use letters, numbers, dot, dash and underscore');
const newPassword = z.string().min(6, 'Password needs at least 6 characters').max(128);
export const adminLoginSchema = z.object({ username: z.string().trim().toLowerCase().min(1).max(30), password: z.string().min(1).max(128) });
export const adminActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list') }),
  z.object({ action: z.literal('add'), username, password: newPassword }),
  z.object({ action: z.literal('remove'), username: z.string().trim().toLowerCase().min(1).max(30) }),
  z.object({ action: z.literal('update'), username: username.optional(), password: newPassword.optional() }),
  z.object({ action: z.literal('delete-customer'), customerId: z.string().uuid() }),
]);
async function db() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }
// Each admin gets a hidden sign-in identity so database rules can recognise them; it is never a customer email.
const identityEmail = (id: string) => `admin-${id}@admin.sultanalmisk.com`;

/** Check the username and password against the locked admin table, then open a session. */
export async function adminLogin(input: z.infer<typeof adminLoginSchema>) {
  const admin = await db();
  const row = await admin.from('admin_accounts').select('id,password_hash,auth_user_id').eq('username', input.username).maybeSingle();
  if (row.error) throw new AdminError('Sign-in is temporarily unavailable.', 503);
  if (!await adminPasswordMatches(row.data?.password_hash, input.password) || !row.data) return null;
  let userId = row.data.auth_user_id;
  const email = identityEmail(row.data.id);
  if (!userId) {
    const created = await admin.auth.admin.createUser({ email, email_confirm: true, app_metadata: { admin_account: true } });
    if (created.error || !created.data.user) throw new AdminError('Sign-in is temporarily unavailable.', 503);
    userId = created.data.user.id;
    const saved = await admin.from('admin_accounts').update({ auth_user_id: userId }).eq('id', row.data.id);
    if (saved.error) throw new AdminError('Sign-in is temporarily unavailable.', 503);
  }
  const role = await admin.from('user_roles').upsert({ user_id: userId, role: 'admin' }, { onConflict: 'user_id,role', ignoreDuplicates: true });
  if (role.error) throw new AdminError('Sign-in is temporarily unavailable.', 503);
  return mint(email);
}

/** Admin list changes; the caller must hold a live admin session. */
export async function adminAction(token: string | null, input: z.infer<typeof adminActionSchema>) {
  const admin = await db();
  if (!token) throw new AdminError('Please sign in to Admin again.', 401);
  const user = await admin.auth.getUser(token);
  const uid = user.data.user?.id;
  if (user.error || !uid) throw new AdminError('Please sign in to Admin again.', 401);
  const [role, mine] = await Promise.all([
    admin.from('user_roles').select('role').eq('user_id', uid).eq('role', 'admin').maybeSingle(),
    admin.from('admin_accounts').select('id,username').eq('auth_user_id', uid).maybeSingle(),
  ]);
  if (!role.data || !mine.data) throw new AdminError('Please sign in to Admin again.', 401);
  const me = mine.data;
  if (input.action === 'add') {
    const added = await admin.from('admin_accounts').insert({ username: input.username, password_hash: await hashAdminPassword(input.password) });
    if (added.error?.code === '23505') throw new AdminError('This username is already an admin.');
    if (added.error) throw new AdminError('Admin not added.', 503);
  } else if (input.action === 'remove') {
    if (input.username === me.username) throw new AdminError('You cannot delete your own admin account.');
    const target = await admin.from('admin_accounts').select('id,auth_user_id').eq('username', input.username).maybeSingle();
    if (!target.data) throw new AdminError('Admin not found.');
    // Dropping the role first ends that admin's access at once, even with a live session.
    if (target.data.auth_user_id) {
      const dropped = await admin.from('user_roles').delete().eq('user_id', target.data.auth_user_id).eq('role', 'admin');
      if (dropped.error) throw new AdminError('Admin not deleted.', 503);
    }
    const removed = await admin.from('admin_accounts').delete().eq('id', target.data.id);
    if (removed.error) throw new AdminError('Admin not deleted.', 503);
    if (target.data.auth_user_id) await admin.auth.admin.deleteUser(target.data.auth_user_id).catch(() => undefined);
  } else if (input.action === 'update') {
    const changes: { username?: string; password_hash?: string } = {};
    if (input.username && input.username !== me.username) changes.username = input.username;
    if (input.password) changes.password_hash = await hashAdminPassword(input.password);
    if (Object.keys(changes).length) {
      const updated = await admin.from('admin_accounts').update(changes).eq('id', me.id);
      if (updated.error?.code === '23505') throw new AdminError('This username is already taken.');
      if (updated.error) throw new AdminError('Changes not saved.', 503);
      if (changes.username) me.username = changes.username;
    }
  } else if (input.action === 'delete-customer') {
    const target = await admin.from('customer_accounts').select('id,auth_user_id').eq('id', input.customerId).maybeSingle();
    if (target.error) throw new AdminError('Customer not deleted.', 503);
    if (!target.data) throw new AdminError('Customer not found.');
    // The sign-in identity goes first: if that fails, nothing else has changed and the delete can be retried.
    if (target.data.auth_user_id) {
      const gone = await admin.auth.admin.deleteUser(target.data.auth_user_id);
      if (gone.error && gone.error.status !== 404) throw new AdminError('Customer not deleted.', 503);
    }
    await admin.from('shop_sessions').delete().eq('customer_id', target.data.id);
    // Their orders stay on record; the database only clears the link to the account.
    const removed = await admin.from('customer_accounts').delete().eq('id', target.data.id);
    if (removed.error) throw new AdminError('Customer not deleted.', 503);
  }
  const list = await admin.from('admin_accounts').select('username').order('created_at');
  if (list.error) throw new AdminError('Could not load admins.', 503);
  return { admins: list.data.map(a => a.username), me: me.username };
}
