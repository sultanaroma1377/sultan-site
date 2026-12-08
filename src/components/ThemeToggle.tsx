import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { applyTheme, readTheme, savedDark, THEME_EVENT, type ThemeState, type ThemeStyle } from '@/lib/theme';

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
const styles: { value: ThemeStyle; label: string }[] = [{ value: 'new', label: 'New theme' }, { value: 'old', label: 'Old theme' }];
export function ThemeStylePicker() {
  const theme = useTheme();
  return <fieldset className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm print:hidden">
    <legend className="sr-only">Website theme</legend>
    <span aria-hidden="true" className="font-medium">Theme</span>
    {styles.map(s => <label key={s.value} className="flex cursor-pointer items-center gap-2">
      <input type="radio" name="site-theme" value={s.value} checked={theme.style === s.value} onChange={() => applyTheme({ style: s.value, dark: s.value === 'old' && savedDark() })} className="h-4 w-4" />{s.label}
    </label>)}
  </fieldset>;
}
