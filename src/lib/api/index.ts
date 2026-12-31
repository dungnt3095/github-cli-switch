// Cầu nối giao diện với backend Rust.
import { accountsApi } from './accounts';
import { notesApi } from './notes';
import { systemApi } from './system';
import { terminalApi } from './terminal';
import { updateApi } from './update';
import { workApi } from './work';

export const api = { ...accountsApi, ...systemApi, ...terminalApi, ...workApi, ...updateApi, ...notesApi };
export type { Note } from './notes';
export type { StashAction, SyncAction } from './work';
export type * from './gitTypes';
export type * from './types';
