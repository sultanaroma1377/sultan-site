import { test, expect, beforeEach, afterAll } from 'bun:test';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { handler as send } from '../functions/send-otp.js';
import { handler as verify } from '../functions/verify-otp.js';
const old = { secret: process.env.OTP_SECRET, user: process.env.GMAIL_USER, password: process.env.GMAIL_APP_PASSWORD };
const oldTransport = nodemailer.createTransport;
let sent, options;
beforeEach(() => {
  process.env.OTP_SECRET = crypto.randomBytes(32).toString('hex');
  process.env.GMAIL_USER = 'test-sender@example.com';
  process.env.GMAIL_APP_PASSWORD = 'fake-test-only-password';
  sent = undefined;
  nodemailer.createTransport = config => { options = config; return { sendMail: async message => { sent = message; } }; };
});
afterAll(() => {
  nodemailer.createTransport = oldTransport;
  for (const [name, value] of [['OTP_SECRET',old.secret],['GMAIL_USER',old.user],['GMAIL_APP_PASSWORD',old.password]]) { if(value===undefined) delete process.env[name]; else process.env[name] = value; }
});
const event = body => ({ httpMethod: 'POST', body: JSON.stringify(body) });
async function challenge() { const response = await send(event({email:' Customer@Example.com '})); return JSON.parse(response.body); }
const code = () => sent.text.match(/\b[1-9]\d{5}\b/)[0];
test('sender generates six digits, expiry, signature without exposing OTP and uses secure Gmail SMTP', async () => {
  const start = Date.now(); const response = await challenge();
  expect(response.success).toBe(true); expect(response.token).toMatch(/^[a-f0-9]{64}$/);
  expect(response.expiresAt).toBeGreaterThanOrEqual(start+600000);
  expect(response.expiresAt).toBeLessThanOrEqual(Date.now()+600000);
  expect(Object.keys(response).sort()).toEqual(['expiresAt','success','token']);
  expect(Number(code())).toBeGreaterThanOrEqual(100000); expect(Number(code())).toBeLessThanOrEqual(999999);
  expect(sent.to).toBe('customer@example.com');
  expect(options.host).toBe('smtp.gmail.com'); expect(options.port).toBe(465); expect(options.secure).toBe(true);
});
test('valid OTP verifies using the normalized email and trimmed code', async () => {
  const c = await challenge(); const response = await verify(event({email:' Customer@Example.com ', otp:` ${code()} `,...c}));
  expect(response.statusCode).toBe(200); expect(JSON.parse(response.body)).toEqual({verified:true});
});
test('wrong code, recipient, signature or timestamp cannot verify', async () => {
  const c = await challenge(); const good = {email:'customer@example.com',otp:code(),...c};
  for (const change of [{otp:code()==='100000'?'100001':'100000'}, {email:'other@example.com'}, {token:'0'.repeat(64)}, {token:'short'}, {expiresAt:c.expiresAt+1}]) {
    expect((await verify(event({...good,...change}))).statusCode).toBe(400);
  }
});
test('expired code is rejected even with a valid signature', async () => {
  const email='customer@example.com', otp='123456', expiresAt=Date.now()-1;
  const token=crypto.createHmac('sha256',process.env.OTP_SECRET).update(`${email}:${otp}:${expiresAt}`).digest('hex');
  expect((await verify(event({email,otp,expiresAt,token}))).statusCode).toBe(400);
});
test('rejects invalid requests before sending mail', async () => {
  expect((await send({httpMethod:'GET'})).statusCode).toBe(405);
  expect((await send(event({email:'bad\r\nTo: other@example.com'}))).statusCode).toBe(400);
  expect((await send({httpMethod:'POST',body:'invalid'})).statusCode).toBe(400);
  expect((await verify({httpMethod:'POST',body:'null'})).statusCode).toBe(400);
  expect(sent).toBeUndefined();
});
