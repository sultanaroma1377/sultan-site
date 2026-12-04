export async function gmailRequest(path: string, body?: object) {
  const key = process.env['GOOGLE_MAIL_API_KEY']; const gateway = process.env['LOVABLE_API_KEY'];
  if (!key || !gateway) throw new Error('Gmail is not connected. Ask the shop administrator to connect it.');
  const response = await fetch(`https://connector-gateway.lovable.dev/google_mail/gmail/v1${path}`, {
    method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${gateway}`, 'X-Connection-Api-Key': key, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) { const message = await response.text(); console.error('Gmail request failed', response.status, message); throw new Error(`Gmail delivery failed (${response.status}). Reconnect Gmail in Admin.`); }
  return response.json();
}
export async function gmailSender(): Promise<string> {
  const profile = await gmailRequest('/users/me/profile');
  if (typeof profile.emailAddress !== 'string') throw new Error('Could not identify connected Gmail');
  return profile.emailAddress;
}
export async function sendSignupCode(email: string, code: string) {
  const sender = await gmailSender();
  const text = `Your SULTAN AL MISK verification code is: ${code}\n\nEnter this code to verify your email before choosing your username and password. If you did not request it, ignore this message.`;
  const raw = [`From: SULTAN AL MISK <${sender}>`, `To: ${email}`, 'Subject: SULTAN AL MISK email verification', 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', '', text].join('\r\n');
  const encoded = btoa(Array.from(new TextEncoder().encode(raw), b => String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  await gmailRequest('/users/me/messages/send', { raw: encoded });
}
