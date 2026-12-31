import type { Profile } from './types';

/** `index` là phần staged, `work` là phần chưa staged; `.` nghĩa là không đổi. */
export type Change = { path: string; from: string | null; index: string; work: string };
export type WorkStatus = {
  head: string;
  branch: string;
  upstream: boolean;
  ahead: number;
  behind: number;
  files: Change[];
  branches: string[];
  remoteBranches: string[];
  author: Profile;
};
export type PushPlan = { branch: string; head: string; destination: string; protected: boolean };
export type Commit = {
  hash: string;
  parents: string[];
  author: string;
  time: number;
  refs: string[];
  subject: string;
  body: string;
};
export type Refs = {
  tags: string[];
  stashes: { index: number; message: string }[];
  remotes: { name: string; url: string }[];
};
export type GhKind = 'pulls' | 'issues' | 'actions' | 'releases' | 'myPulls' | 'myIssues';
export type GhStep = { name: string; status: string; conclusion: string };
export type GhJob = GhStep & { steps: GhStep[] };
export type GhItem = { id: number; title: string; meta: string; state: string; date: string; url: string };
