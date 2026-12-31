import { api } from '@/lib/api';
import { reportError, terminalStore } from './store';

// Theo dõi `gh auth login`/`refresh`: lấy mã một lần, mở trang đăng nhập trong app rồi bấm Enter thay người dùng.
export function watchLogin(windowTitle: string) {
  let text = '';
  let pressed = false;
  const decoder = new TextDecoder();
  return (bytes: Uint8Array) => {
    // eslint-disable-next-line no-control-regex
    const ansi = /\x1b\[[0-9;?]*[A-Za-z]/g;
    text = (text + decoder.decode(bytes, { stream: true })).replace(ansi, '').slice(-2000);
    // gh mới: "One-time code (XXXX-XXXX) ...", gh cũ: "one-time code: XXXX-XXXX"
    const code = text.match(/one-time code[^A-Z0-9]{1,4}([A-Z0-9]{4}-[A-Z0-9]{4})/i)?.[1];
    if (!code || pressed || !/Press Enter/.test(text)) return;
    pressed = true;
    terminalStore.set({ login: true });
    terminalStore.setTab('gh', { status: ['loginCode', code] });
    api
      .copy(code)
      .then(() => api.openLogin(windowTitle))
      .then(() => api.runInput('gh', '\r'))
      .catch(reportError);
  };
}
