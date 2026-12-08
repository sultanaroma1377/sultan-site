// The design (new/old) is a shop setting chosen in Admin; this browser only caches the last seen choice so pages paint
// without a flash. Light or dark inside the old design stays the viewer's own preference.
export type ThemeStyle = 'new' | 'old';
export type ThemeState = { style: ThemeStyle; dark: boolean };
export const THEME_EVENT = 'sultan-theme';
/** Runs before first paint so the saved choice shows without a flash. New design is the default and has no dark mode. */
export const THEME_BOOT = `try{var n=localStorage.getItem('sultan_style')!=='old',c=document.documentElement.classList;c.toggle('theme-luxe',n);c.toggle('dark',!n&&localStorage.getItem('sultan_theme')!=='light')}catch(e){}`;
export function readTheme(): ThemeState {
  const c = document.documentElement.classList;
  return { style: c.contains('theme-luxe') ? 'new' : 'old', dark: c.contains('dark') };
}
/** The old design's saved light/dark choice (dark unless the viewer picked light). */
export function savedDark() {
  try { return localStorage.getItem('sultan_theme') !== 'light'; } catch { return true; }
}
export function applyTheme(next: ThemeState) {
  const c = document.documentElement.classList;
  // Dark mode exists only in the old design.
  const dark = next.style === 'old' && next.dark;
  c.toggle('theme-luxe', next.style === 'new');
  c.toggle('dark', dark);
  try { localStorage.setItem('sultan_style', next.style); if (next.style === 'old') localStorage.setItem('sultan_theme', dark ? 'dark' : 'light'); } catch { /* Switching still works without persistence. */ }
  window.dispatchEvent(new Event(THEME_EVENT));
}
