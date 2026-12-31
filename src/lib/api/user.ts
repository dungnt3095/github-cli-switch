import { invoke } from '@tauri-apps/api/core';

export type ProfileFields = {
  name: string;
  bio: string;
  company: string;
  location: string;
  blog: string;
  twitter_username: string;
};
export type UserEmail = { email: string; primary: boolean; verified: boolean };
export type CloudSshKey = { id: number; title: string; key: string };
export type CloudGpgKey = { id: number; key_id: string; name: string | null };
export type UserRead = { kind: 'profile' | 'emails' | 'sshKeys' | 'gpgKeys' };
export type UserWrite =
  | { kind: 'profile'; fields: ProfileFields }
  | { kind: 'addSshKey'; title: string; key: string }
  | { kind: 'addGpgKey'; key: string }
  | { kind: 'deleteSshKey' | 'deleteGpgKey'; id: number };

export const userApi = {
  userRead: <T>(login: string, what: UserRead) => invoke<T>('user_read', { login, what }),
  userWrite: (login: string, change: UserWrite) => invoke<void>('user_write', { login, change }),
  copyToken: (login: string) => invoke<void>('copy_token', { login }),
};
