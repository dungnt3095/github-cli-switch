import { useSyncExternalStore } from 'react';
import { applyTheme, themeStore } from '@/lib/theme';

export function useTheme() {
  const theme = useSyncExternalStore(themeStore.subscribe, themeStore.get);
  const toggle = () => applyTheme(theme === 'dark' ? 'light' : 'dark');
  return { theme, toggle };
}
