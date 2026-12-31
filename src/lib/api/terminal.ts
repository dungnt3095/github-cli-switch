import { Channel, invoke } from '@tauri-apps/api/core';
import type { RunEvent, RunOptions, Size } from './types';

const stream = (command: string, options: object, onEvent: (event: RunEvent) => void) => {
  const channel = new Channel<RunEvent>();
  channel.onmessage = onEvent;
  return invoke<void>(command, { ...options, onEvent: channel });
};

export const terminalApi = {
  runStart: (options: RunOptions, onEvent: (e: RunEvent) => void) => stream('run_start', options, onEvent),
  shellStart: (options: Size & { id: string; cwd: string }, onEvent: (e: RunEvent) => void) =>
    stream('shell_start', options, onEvent),
  runInput: (id: string, data: string) => invoke<void>('run_input', { id, data }),
  runResize: (id: string, cols: number, rows: number) => invoke<void>('run_resize', { id, cols, rows }),
  runStop: (id: string) => invoke<void>('run_stop', { id }),
};
