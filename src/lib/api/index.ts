// Cầu nối giao diện với backend Rust.
import { accountsApi } from './accounts';
import { filesApi } from './files';
import { notesApi } from './notes';
import { systemApi } from './system';
import { terminalApi } from './terminal';
import { updateApi } from './update';
import { workApi } from './work';

export const api = {
  ...accountsApi,
  ...systemApi,
  ...terminalApi,
  ...workApi,
  ...updateApi,
  ...notesApi,
  ...filesApi,
};
export type { Note } from './notes';
export type { FileContent } from './files';
export type { StashAction, SyncAction } from './work';
export type * from './gitTypes';
export type * from './types';
