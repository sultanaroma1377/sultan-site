/// <reference types="bun" />
import { test, expect } from 'bun:test';
import { adminAttemptRecord } from './admin-attempt';

const id = '11111111-1111-4111-8111-111111111111';
test('failed admin login is associated with the submitting browser without its password', () => {
  const record = adminAttemptRecord({ visitorId: id, username: ' OWNER ', password: 'not-for-audit' }, 'Chrome/120 Android', 'failed', () => 'unused');
  expect(record).toEqual({ visitor_id: id, device_info: 'Chrome on Android', attempted_username: 'owner', attempt_result: 'failed' });
  expect(JSON.stringify(record)).not.toContain('not-for-audit');
});
test('successful and unavailable attempts retain the server-determined outcome', () => {
  for (const result of ['success', 'unavailable'] as const) {
    expect(adminAttemptRecord({ visitorId: id, username: 'owner', result: 'failed' }, '', result, () => 'unused').attempt_result).toBe(result);
  }
});
test('attempt without a valid browser ID still gets a server-generated identifier', () => {
  expect(adminAttemptRecord({ visitorId: 'invalid' }, '', 'failed', () => id).visitor_id).toBe(id);
});