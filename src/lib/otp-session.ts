import { z } from 'zod';
export const otpProofSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  otp: z.string().trim().regex(/^[1-9][0-9]{5}$/),
  token: z.string().regex(/^[a-f0-9]{64}$/),
  expiresAt: z.number().int().positive(),
});
export type OtpProof = z.infer<typeof otpProofSchema>;
export type OtpSession = { access_token: string; refresh_token: string };
export class OtpSessionError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
export function validateProofWindow(proof: OtpProof, now = Date.now()) {
  if (proof.expiresAt <= now || proof.expiresAt > now + 660000) throw new OtpSessionError('Invalid or expired code. Request a new code.', 400);
}
export const OTP_SESSION_PATH = '/api/public/otp-session';
export const CLOUD_SESSION_ORIGIN = 'https://sultanalmisk.lovable.app';
export function sessionEndpoint(origin: string) {
  // Netlify calls the single approved Cloud endpoint, not a local server-function stub.
  return origin === 'https://sultanalmisk.com' || origin === 'https://www.sultanalmisk.com'
    ? `${CLOUD_SESSION_ORIGIN}${OTP_SESSION_PATH}` : OTP_SESSION_PATH;
}
export const OTP_RESET_PATH = '/api/public/otp-reset';
export function resetEndpoint(origin: string) {
  return sessionEndpoint(origin).replace(OTP_SESSION_PATH, OTP_RESET_PATH);
}
