// Browser-safe visitor rules: a random ID per browser (not hardware), one visit per browser session.
type KeyStore = { getItem(key: string): string | null; setItem(key: string, value: string): void };

export const VISITOR_ID_KEY = 'sultan_visitor_id';
export const VISIT_COUNTED_KEY = 'sultan_visit_counted';

/** Returns this browser's visitor ID, creating one the first time. */
export function visitorId(local: KeyStore, makeId: () => string): string {
  const saved = local.getItem(VISITOR_ID_KEY);
  if (saved && /^[0-9a-f-]{36}$/i.test(saved)) return saved;
  const id = makeId();
  local.setItem(VISITOR_ID_KEY, id);
  return id;
}

/** True only for the first page of a browser session, so reloads and page changes don't add visits. */
export function startsNewVisit(session: KeyStore): boolean {
  if (session.getItem(VISIT_COUNTED_KEY)) return false;
  session.setItem(VISIT_COUNTED_KEY, '1');
  return true;
}

/** Short readable device description such as "Chrome on Android". */
export function describeDevice(ua: string): string {
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X|Macintosh/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Unknown device';
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Browser';
  return `${browser} on ${os}`;
}
