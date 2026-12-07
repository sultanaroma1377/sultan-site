import nodemailer from 'nodemailer';
import { crypto, json, normalize, validEmail, sign } from '../lib/otp-utils.js';
export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if ((event.body || '').length > 4096) return json(413, { error: 'Request too large.' });
  let parsed;
  try { parsed = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid request.' }); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return json(400, { error: 'Invalid request.' });
  try {
    const email = normalize(parsed.email);
    if (!validEmail(email)) return json(400, { error: 'Enter a valid email address.' });
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return json(500, { error: 'Email sending is not configured.' });
    const otp = String(crypto.randomInt(100000, 1000000));
    const expiresAt = Date.now() + 10 * 60 * 1000;
    const token = sign(email, otp, expiresAt);
    const transport = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
    await transport.sendMail({ from: `SULTAN AL MISK <${process.env.GMAIL_USER}>`, to: email, subject: 'SULTAN AL MISK email verification', text: `Your SULTAN AL MISK verification code is ${otp}. It expires in 10 minutes.` });
    return json(200, { success: true, token, expiresAt });
  } catch (error) { console.error('OTP email delivery failed.'); return json(500, { error: 'Could not send the code. Please try again.' }); }
};
