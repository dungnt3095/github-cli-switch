import { invoke } from '@tauri-apps/api/core';
import type { Update } from './types';

export const updateApi = {
  updateCheck: () => invoke<Update | null>('update_check'),
  updateInstall: () => invoke<void>('update_install'),
};
