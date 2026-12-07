// Browser-safe admin password hashing (PBKDF2); stored form is `pbkdf2:<salt>:<hex>`.
export async function hashAdminPassword(password: string, salt: string = crypto.randomUUID()) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256);
  return `pbkdf2:${salt}:${Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('')}`;
}
export async function adminPasswordMatches(stored: string | null | undefined, password: string) {
  // Always hash, so an unknown username takes as long as a wrong password.
  const parts = (stored ?? '').split(':');
  const valid = parts.length === 3 && parts[0] === 'pbkdf2';
  const expected = valid ? stored! : 'pbkdf2:none:';
  const actual = await hashAdminPassword(password, valid ? parts[1] : 'none');
  let diff = expected.length ^ actual.length;
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ (expected.charCodeAt(i) || 0);
  return valid && diff === 0;
}
