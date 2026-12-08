// Viewer-only display preference: which design (new/old) and light or dark. Never touches shop data.
export type ThemeStyle = 'new' | 'old';
export type ThemeState = { style: ThemeStyle; dark: boolean };
export const THEME_EVENT = 'sultan-theme';
/** Runs before first paint so the saved choice shows without a flash. New design + light is the default. */
export const THEME_BOOT = `try{var n=localStorage.getItem('sultan_style')!=='old',m=localStorage.getItem('sultan_theme'),c=document.documentElement.classList;c.toggle('theme-luxe',n);c.toggle('dark',m?m!=='light':!n)}catch(e){}`;
export function readTheme(): ThemeState {
  const c = document.documentElement.classList;
  return { style: c.contains('theme-luxe') ? 'new' : 'old', dark: c.contains('dark') };
}
export function applyTheme(next: ThemeState) {
  const c = document.documentElement.classList;
  c.toggle('theme-luxe', next.style === 'new');
  c.toggle('dark', next.dark);
  try { localStorage.setItem('sultan_style', next.style); localStorage.setItem('sultan_theme', next.dark ? 'dark' : 'light'); } catch { /* Switching still works without persistence. */ }
  window.dispatchEvent(new Event(THEME_EVENT));
}
