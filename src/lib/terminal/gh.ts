import { api } from '@/lib/api';
import { watchLogin } from './loginWatcher';
import { session } from './session';
import { showTab, terminalStore } from './store';

type Request = { argv: string[]; cwd: string | null; login: string | null; loginWindowTitle: string };

export async function runGh({ argv, cwd, login, loginWindowTitle }: Request) {
  if (terminalStore.tab('gh')?.busy) {
    showTab('gh');
    throw new Error('E:errBusy');
  }
  const inAppBrowser = argv[1] === 'auth' && (argv[2] === 'login' || argv[2] === 'refresh');
  terminalStore.set({ login: false });
  const title = argv.map((a) => (/[\s"]/.test(a) ? JSON.stringify(a) : a)).join(' ');
  try {
    return await session(
      'gh',
      title,
      (size, onEvent) => api.runStart({ argv, cwd, login, inAppBrowser, ...size }, onEvent),
      inAppBrowser ? watchLogin(loginWindowTitle) : undefined,
    );
  } finally {
    if (inAppBrowser) {
      terminalStore.set({ login: false });
      api.closeLogin().catch(() => {});
    }
  }
}
