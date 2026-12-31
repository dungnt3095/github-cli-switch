import { useState } from 'react';
import { applyTheme, readTheme } from '@/lib/theme';

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    setTheme(next);
  };
  return { theme, toggle };
}
