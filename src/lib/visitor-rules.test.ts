/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { describeDevice, startsNewVisit, visitorId } from './visitor-rules';

function memory() { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; }

test('a browser keeps the same visitor ID on later visits', () => {
  const local = memory();
  const first = visitorId(local, () => '11111111-1111-4111-8111-111111111111');
  const again = visitorId(local, () => '22222222-2222-4222-8222-222222222222');
  expect(again).toBe(first);
});

test('only the first page of a browser session counts as a visit', () => {
  const session = memory();
  expect(startsNewVisit(session)).toBe(true);
  expect(startsNewVisit(session)).toBe(false);
  expect(startsNewVisit(memory())).toBe(true);
});

test('device description names browser and system', () => {
  expect(describeDevice('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36')).toBe('Chrome on Android');
  expect(describeDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile Safari/604.1')).toBe('Safari on iPhone');
});
