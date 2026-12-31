import { invoke } from '@tauri-apps/api/core';
import type { WorkStatus } from './types';

export type SyncAction = 'fetch' | 'pull' | 'push';

export const workApi = {
  workStatus: (dir: string) => invoke<WorkStatus>('work_status', { dir }),
  workDiff: (dir: string, path: string, untracked: boolean) =>
    invoke<string>('work_diff', { dir, path, untracked }),
  workCommit: (dir: string, paths: string[], all: boolean, message: string) =>
    invoke<void>('work_commit', { dir, paths, all, message }),
  workSwitch: (dir: string, name: string, create: boolean) =>
    invoke<void>('work_switch', { dir, name, create }),
  workSync: (dir: string, action: SyncAction, login: string | null) =>
    invoke<void>('work_sync', { dir, action, login }),
};
