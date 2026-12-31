// Trạng thái các tab terminal. Nằm ngoài React vì tiến trình sống lâu hơn mỗi lần render.
import type { Key } from '@/i18n/dictionaries';

export type Tab = {
  id: string;
  kind: 'gh' | 'shell';
  title: string;
  busy: boolean;
  status: [Key, ...(string | number)[]] | null;
  tone: '' | 'ok' | 'bad';
};
export type TerminalState = {
  open: boolean;
  /** Đang mở nhưng thu lại thành một thanh ở đáy. */
  collapsed: boolean;
  current: string;
  tabs: Tab[];
  login: boolean;
};

export const newTab = (id: string, kind: Tab['kind'], title = ''): Tab => ({
  id,
  kind,
  title,
  busy: false,
  status: null,
  tone: '',
});

let state: TerminalState = {
  open: false,
  collapsed: false,
  current: 'gh',
  tabs: [newTab('gh', 'gh')],
  login: false,
};
const listeners = new Set<() => void>();

export const terminalStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get: () => state,
  set: (patch: Partial<TerminalState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  },
  tab: (id: string) => state.tabs.find((tab) => tab.id === id),
  setTab: (id: string, patch: Partial<Tab>) =>
    terminalStore.set({ tabs: state.tabs.map((tab) => (tab.id === id ? { ...tab, ...patch } : tab)) }),
};

export const showTab = (id: string) => terminalStore.set({ open: true, collapsed: false, current: id });
export const toggleCollapsed = () => terminalStore.set({ collapsed: !state.collapsed });
export const hidePanel = () => terminalStore.set({ open: false });

let report: (error: unknown) => void = console.error;
export const reportError = (error: unknown) => report(error);
export const setTerminalErrorHandler = (handler: typeof report) => {
  report = handler;
};
