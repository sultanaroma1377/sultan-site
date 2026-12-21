import { expect, test } from 'vitest';
import { bottleShareUrl, selectedBottle, senderName } from './bottle-sharing';

test('shared links retain the sender name and Republic Day bottle on reopening', () => {
  const url = new URL(bottleShareUrl('https://sultanalmisk.com/?other=1#old', 'Amina & Ali'));
  expect(url.pathname).toBe('/');
  expect(url.searchParams.get('sender')).toBe('Amina & Ali');
  expect(url.searchParams.get('bottle')).toBe('republic');
  expect(url.searchParams.has('other')).toBe(false);
  expect(url.hash).toBe('');
});
test('shared Republic Day links override the store choice, while ordinary visits use Admin settings', () => {
  expect(selectedBottle('existing', 'republic')).toBe('republic');
  expect(selectedBottle('republic', undefined)).toBe('republic');
  expect(selectedBottle(undefined, undefined)).toBe('existing');
});
test('names are trimmed, bounded, and kept as text including non-English names', () => {
  expect(senderName('  Amina\n ')).toBe('Amina');
  expect(senderName('علي')).toBe('علي');
  expect(senderName('x'.repeat(40))).toHaveLength(28);
  expect(senderName(null)).toBe('');
});