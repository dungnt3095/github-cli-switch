import { invoke } from '@tauri-apps/api/core';
import type { Change, Commit, GhItem, GhJob, GhKind, PushPlan, Refs, WorkStatus } from './gitTypes';

export type SyncAction = 'fetch' | 'pull' | 'rebase' | 'push';
export type StashAction = 'push' | 'pop' | 'apply' | 'drop';

export const workApi = {
  workStatus: (dir: string) => invoke<WorkStatus>('work_status', { dir }),
  workDiff: (dir: string, path: string, staged: boolean, untracked: boolean) =>
    invoke<string>('work_diff', { dir, path, staged, untracked }),
  workStage: (dir: string, paths: string[], staged: boolean) =>
    invoke<void>('work_stage', { dir, paths, staged }),
  /** `amend` là nhánh và commit muốn sửa, null là commit mới. */
  workCommit: (dir: string, subject: string, body: string, amend: { branch: string; head: string } | null) =>
    invoke<void>('work_commit', { dir, subject, body, amend }),
  workSwitch: (dir: string, name: string, create: boolean) =>
    invoke<void>('work_switch', { dir, name, create }),
  workMerge: (dir: string, name: string) => invoke<void>('work_merge', { dir, name }),
  workPreparePush: (dir: string, fullName: string, login: string, branch: string) =>
    invoke<PushPlan>('work_prepare_push', { dir, fullName, login, branch }),
  workSync: (dir: string, fullName: string, action: SyncAction, login: string, plan?: PushPlan) =>
    invoke<void>('work_sync', { dir, fullName, action, login, plan }),
  historyLog: (dir: string, revision: string) => invoke<Commit[]>('history_log', { dir, revision }),
  commitFiles: (dir: string, hash: string) => invoke<Change[]>('commit_files', { dir, hash }),
  commitDiff: (dir: string, hash: string, path: string) => invoke<string>('commit_diff', { dir, hash, path }),
  repoRefs: (dir: string) => invoke<Refs>('repo_refs', { dir }),
  repoStash: (dir: string, action: StashAction, index: number, message: string) =>
    invoke<void>('repo_stash', { dir, action, index, message }),
  repoTag: (dir: string, name: string, remove: boolean) =>
    invoke<void>('repo_tag', { dir, name, delete: remove }),
  ghItems: (kind: GhKind, repo: string, login: string) => invoke<GhItem[]>('gh_items', { kind, repo, login }),
  ghJobs: (repo: string, id: number, login: string) => invoke<GhJob[]>('gh_jobs', { repo, id, login }),
};
