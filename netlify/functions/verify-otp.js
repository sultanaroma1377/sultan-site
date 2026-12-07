import { crypto, json, normalize, validEmail, sign } from '../lib/otp-utils.js';
export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if ((event.body || '').length > 4096) return json(413, { error: 'Request too large.' });
  let parsed;
  try { parsed = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid request.' }); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return json(400, { error: 'Invalid request.' });
  try {
    const body = parsed;
    const email = normalize(body.email); const otp = String(body.otp || '').trim(); const expiresAt = Number(body.expiresAt); const token = String(body.token || '');
    if (!validEmail(email) || !/^\d{6}$/.test(otp) || !Number.isFinite(expiresAt) || !/^[a-f0-9]{64}$/.test(token) || Date.now() >= expiresAt) return json(400, { error: 'Invalid or expired code.' });
    const expected = Buffer.from(sign(email, otp, expiresAt), 'hex'); const actual = Buffer.from(token, 'hex');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return json(400, { error: 'Invalid or expired code.' });
    return json(200, { verified: true });
  } catch (error) { console.error('OTP verification failed.'); return json(400, { error: 'Invalid or expired code.' }); }
};
