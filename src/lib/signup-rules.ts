import { z } from 'zod';
export const signupEmail = z.string().trim().email().max(254).transform(s => s.toLowerCase());
export const signupDetails = z.object({ username: z.string().trim().toLowerCase().min(3).max(30).regex(/^[a-z0-9_.]+$/), password: z.string().min(6).max(128) });
export function requireVerifiedEmail(email: string | undefined, confirmed: boolean) {
  if (!email || !confirmed) throw new Error('Verify your email before creating your account');
  return email;
}
