import { api } from '@/lib/api';
import { session } from './session';
import { newTab, reportError, showTab, terminalStore } from './store';
import { disposeView } from './views';

let counter = 0;

/** Mỗi thư mục một tab: đang có tab chạy ở đúng thư mục đó thì chuyển sang, không thì mở tab mới. */
export async function openShell(cwd: string | null) {
  try {
    const dir = cwd || (await api.homeDir());
    const { tabs } = terminalStore.get();
    const running = tabs.find((tab) => tab.kind === 'shell' && tab.busy && tab.title === dir);
    if (running) return showTab(running.id);
    const id = `shell-${++counter}`;
    terminalStore.set({ tabs: [...tabs, newTab(id, 'shell', dir)] });
    await session(id, dir, (size, onEvent) => api.shellStart({ id, cwd: dir, ...size }, onEvent));
  } catch (error) {
    reportError(error);
  }
}

/** Dừng tiến trình (nếu còn) rồi bỏ tab. */
export async function closeShell(id: string) {
  if (terminalStore.tab(id)?.busy) await api.runStop(id).catch(reportError);
  const { tabs, current } = terminalStore.get();
  const left = tabs.filter((tab) => tab.id !== id);
  terminalStore.set({ tabs: left, current: current === id ? left[left.length - 1].id : current });
  disposeView(id);
}

/** Đóng mọi terminal đang đứng trong thư mục sắp bị xoá. */
export const closeShellsIn = (dir: string) =>
  Promise.all(
    terminalStore
      .get()
      .tabs.filter((tab) => tab.kind === 'shell' && tab.title === dir)
      .map((tab) => closeShell(tab.id)),
  );
