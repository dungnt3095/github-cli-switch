// Giao diện sáng hoặc tối, nhớ trên máy này.
import { createStore } from './store';

export type Theme = 'light' | 'dark';

export const readTheme = (): Theme => (localStorage.getItem('theme') === 'dark' ? 'dark' : 'light');

export const themeStore = createStore<Theme>(readTheme());

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  localStorage.setItem('theme', theme);
  themeStore.set(theme);
}
