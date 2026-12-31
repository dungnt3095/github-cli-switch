import { getCurrentWindow } from '@tauri-apps/api/window';
import type { Fail } from './useNotify';

/** Thu nhỏ, phóng to, đóng cửa sổ app. */
export function useWindowActions(fail: Fail) {
  return (action: 'minimize' | 'toggleMaximize' | 'close') => () => {
    getCurrentWindow()[action]().catch(fail);
  };
}
