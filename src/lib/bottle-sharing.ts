export function senderName(value: unknown): string {
  return typeof value === 'string' ? Array.from(value.replace(/[\u0000-\u001f\u007f]/g, '').trim()).slice(0, 28).join('') : '';
}

export function bottleShareUrl(currentUrl: string, name: string): string {
  const url = new URL(currentUrl);
  url.pathname = '/';
  url.search = '';
  url.hash = '';
  url.searchParams.set('bottle', 'republic');
  url.searchParams.set('sender', senderName(name));
  return url.href;
}

export function selectedBottle(setting: unknown, shared: unknown): 'existing' | 'republic' {
  return shared === 'republic' || setting === 'republic' ? 'republic' : 'existing';
}