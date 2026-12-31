import { useSyncExternalStore } from 'react';
import { prefs, setPrefs } from '@/lib/prefs';

export function usePrefs() {
  return { ...useSyncExternalStore(prefs.subscribe, prefs.get), change: setPrefs };
}
