// Cầu nối giao diện với backend Rust.
import { accountsApi } from './accounts';
import { filesApi } from './files';
import { notesApi } from './notes';
import { repoAdminApi } from './repoAdmin';
import { settingsApi } from './settings';
import { systemApi } from './system';
import { terminalApi } from './terminal';
import { updateApi } from './update';
import { userApi } from './user';
import { workApi } from './work';

export const api = {
  ...accountsApi,
  ...systemApi,
  ...terminalApi,
  ...workApi,
  ...updateApi,
  ...userApi,
  ...notesApi,
  ...filesApi,
  ...settingsApi,
  ...repoAdminApi,
};
export type { Note } from './notes';
export type { FileContent } from './files';
export type { StashAction, SyncAction } from './work';
export type * from './gitTypes';
export type * from './types';
export type { AccountInfo, ConfigEntry, SshKey } from './settings';
export type { AdminInfo, Person, RepoValue, RepoValues } from './repoAdmin';
export type * from './repoAdminTypes';
