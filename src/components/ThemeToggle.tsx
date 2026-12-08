import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { applyTheme, readTheme, savedDark, THEME_EVENT, type ThemeState, type ThemeStyle } from '@/lib/theme';
import { useStore } from '@/lib/store';

function useTheme() {
  const [theme, setTheme] = useState<ThemeState>({ style: 'new', dark: false });
  useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);
  return theme;
}
export function ThemeToggle() {
  const theme = useTheme();
  if (theme.style === 'new') return null;
  const label = theme.dark ? 'Switch to light mode' : 'Switch to dark mode';
  return <Button variant="outline" size="icon" className="fixed bottom-5 right-5 z-40 h-11 w-11 rounded-full bg-card shadow-lg print:hidden" onClick={() => applyTheme({ ...theme, dark: !theme.dark })} aria-label={label} title={label}>{theme.dark ? <Sun /> : <Moon />}</Button>;
}
/** Applies the design the shop owner picked in Admin once the shop settings have loaded. */
export function SiteThemeSync() {
  const style: ThemeStyle = useStore(s => s.site.theme) === 'old' ? 'old' : 'new';
  const ready = useStore(s => s.catalogStatus === 'ready');
  useEffect(() => {
    if (!ready || readTheme().style === style) return;
    applyTheme({ style, dark: style === 'old' && savedDark() });
  }, [ready, style]);
  return null;
}
