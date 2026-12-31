import { invoke } from '@tauri-apps/api/core';
import type { AdminRead, AdminWrite, LocalSettings } from './repoAdminTypes';

export type RepoFields = {
  description: string | null;
  homepage: string | null;
  visibility: string;
  default_branch: string;
  has_issues: boolean;
  has_wiki: boolean;
  has_projects: boolean;
  allow_merge_commit: boolean;
  allow_squash_merge: boolean;
  allow_rebase_merge: boolean;
  delete_branch_on_merge: boolean;
  archived: boolean;
};
export type Role = 'admin' | 'maintain' | 'write' | 'triage' | 'read';
export type AdminInfo = { fields: RepoFields; role: Role; organization: boolean; branches: string[] };
export type Person = { login: string; role: string; invitation: number | null };
export type RepoValue = { name: string; value: string | null };
export type RepoValues = { secrets: RepoValue[]; variables: RepoValue[] };

type Target = { repo: string; login: string };
type Scoped = Target & { env: string | null };

export const repoAdminApi = {
  adminRead: <T>(to: Target, what: AdminRead) => invoke<T>('admin_read', { ...to, what }),
  adminWrite: (to: Target, change: AdminWrite) => invoke<void>('admin_write', { ...to, change }),
  adminLocal: (dir: string) => invoke<LocalSettings>('admin_local', { dir }),
  adminInfo: (to: Target) => invoke<AdminInfo>('admin_info', to),
  adminUpdate: (to: Target, patch: Partial<RepoFields>) => invoke<void>('admin_update', { ...to, patch }),
  adminTransfer: (to: Target, owner: string, typed: string) =>
    invoke<void>('admin_transfer', { ...to, owner, typed }),
  adminDelete: (to: Target, typed: string) => invoke<void>('admin_delete', { ...to, typed }),
  adminPeople: (to: Target) => invoke<Person[]>('admin_people', to),
  adminInvite: (to: Target, user: string, role: string) =>
    invoke<void>('admin_invite', { ...to, user, role }),
  adminUninvite: (to: Target, user: string, invitation: number | null) =>
    invoke<void>('admin_uninvite', { ...to, user, invitation }),
  adminEnvironments: (to: Target) => invoke<string[]>('admin_environments', to),
  adminEnvironment: (to: Target, env: string, keep: boolean) =>
    invoke<void>('admin_environment', { ...to, env, keep }),
  adminValues: (at: Scoped) => invoke<RepoValues>('admin_values', at),
  adminValueSet: (at: Scoped, secret: boolean, name: string, value: string) =>
    invoke<void>('admin_value_set', { ...at, secret, name, value }),
  adminValueDelete: (at: Scoped, secret: boolean, name: string) =>
    invoke<void>('admin_value_delete', { ...at, secret, name }),
};
