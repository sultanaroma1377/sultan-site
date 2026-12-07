import { expect, test } from 'bun:test';
import { adminPasswordMatches, hashAdminPassword } from './admin-password';

test('admin password matches only the saved password', async () => {
  const stored = await hashAdminPassword('secret-pass');
  expect(await adminPasswordMatches(stored, 'secret-pass')).toBe(true);
  expect(await adminPasswordMatches(stored, 'secret-pasS')).toBe(false);
});
test('unknown admin or unhashed stored value never signs in', async () => {
  expect(await adminPasswordMatches(null, 'aaa')).toBe(false);
  expect(await adminPasswordMatches('aaa', 'aaa')).toBe(false);
});
