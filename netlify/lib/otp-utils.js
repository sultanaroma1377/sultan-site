import crypto from 'node:crypto';
const json = (statusCode, body) => ({ statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });
const normalize = (email) => String(email || '').toLowerCase().trim();
const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
function sign(email, otp, expiresAt) {
  const secret = process.env.OTP_SECRET;
  if (!secret) throw new Error('OTP_SECRET is not configured');
  return crypto.createHmac('sha256', secret).update(`${normalize(email)}:${otp}:${expiresAt}`).digest('hex');
}
export { crypto, json, normalize, validEmail, sign };
