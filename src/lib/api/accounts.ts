import { invoke } from '@tauri-apps/api/core';
import type { Profile, Repo, State } from './types';

export const accountsApi = {
  state: () => invoke<State>('state'),
  suggest: (login: string) => invoke<Profile>('suggest', { login }),
  save: (login: string, profile: Profile) => invoke<void>('save', { login, profile }),
  switch: (login: string, profile: Profile) => invoke<void>('switch', { login, profile }),
  removeAccount: (login: string) => invoke<void>('remove_account', { login }),
  repos: (login: string) => invoke<Repo[]>('repos', { login }),
};
