import type { RunEvent, Size } from '@/lib/api';
import { showTab, terminalStore } from './store';
import { viewOf } from './views';

type Start = (size: Size, onEvent: (event: RunEvent) => void) => Promise<void>;

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));

/** Chạy một tiến trình trong tab `id`, trả về mã thoát. */
export async function session(id: string, title: string, start: Start, onData?: (bytes: Uint8Array) => void) {
  const { term } = viewOf(id);
  terminalStore.setTab(id, { busy: true, title, status: ['running'], tone: '' });
  showTab(id);
  await nextFrame(); // đợi React hiện khung để biết số cột, số dòng
  term.reset();
  let done: (code: number) => void;
  const exit = new Promise<number>((resolve) => {
    done = resolve;
  });
  try {
    await start({ cols: term.cols, rows: term.rows }, (event) => {
      if (event.type === 'exit') return done(event.value);
      const bytes = new Uint8Array(event.value);
      term.write(bytes);
      onData?.(bytes);
    });
  } catch (error) {
    terminalStore.setTab(id, { busy: false, status: ['startFailed'], tone: 'bad' });
    throw error;
  }
  const code = await exit;
  terminalStore.setTab(id, {
    busy: false,
    status: code === 0 ? ['done'] : ['failed', code],
    tone: code === 0 ? 'ok' : 'bad',
  });
  return code;
}
