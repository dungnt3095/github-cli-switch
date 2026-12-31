// Mỗi tab có một xterm riêng.
import { FitAddon } from '@xterm/addon-fit';
import { Terminal } from '@xterm/xterm';
import { api } from '@/lib/api';
import { reportError, terminalStore } from './store';

const views = new Map<string, ReturnType<typeof create>>();

function create(id: string) {
  const term = new Terminal({ fontSize: 13, cursorBlink: true, theme: { background: '#16122f' } });
  const fit = new FitAddon();
  term.loadAddon(fit);
  const busy = () => terminalStore.tab(id)?.busy;
  term.onData((data) => {
    if (busy()) api.runInput(id, data).catch(reportError);
  });
  term.onResize(({ cols, rows }) => {
    if (busy()) api.runResize(id, cols, rows).catch(() => {});
  });
  term.attachCustomKeyEventHandler((event) => {
    if (event.type !== 'keydown' || !event.ctrlKey || !event.shiftKey || event.code !== 'KeyC') return true;
    event.preventDefault();
    api.copy(term.getSelection()).catch(reportError);
    return false;
  });
  return { term, fit };
}

export function viewOf(id: string) {
  let view = views.get(id);
  if (!view) views.set(id, (view = create(id)));
  return view;
}

export function disposeView(id: string) {
  views.get(id)?.term.dispose();
  views.delete(id);
}

/** Gắn xterm vào phần tử đang hiện và giữ cho vừa khung. */
export function mountTerminal(id: string, host: HTMLElement) {
  const { term, fit } = viewOf(id);
  if (!term.element) term.open(host);
  else if (term.element.parentElement !== host) host.append(term.element);
  fit.fit();
  term.focus();
  const observer = new ResizeObserver(() => fit.fit());
  observer.observe(host);
  return () => observer.disconnect();
}
