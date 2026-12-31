import { useSyncExternalStore } from 'react';
import { api } from '@/lib/api';
import { hidePanel, terminalStore, toggleCollapsed } from '@/lib/terminal/store';
import type { Fail } from './useNotify';

export function useTerminalPanel(fail: Fail) {
  const state = useSyncExternalStore(terminalStore.subscribe, terminalStore.get);
  const tab = state.tabs.find((item) => item.id === state.current) ?? state.tabs[0];
  return {
    ...state,
    tab,
    hide: hidePanel,
    toggleCollapsed,
    openBrowser: () => api.open('https://github.com/login/device').catch(fail),
    stop: () => api.runStop(tab.id).catch(fail),
  };
}
