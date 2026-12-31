export type Profile = { name: string; email: string };
export type Account = { login: string; active: boolean; state: string };
export type Repo = {
  fullName: string;
  description: string | null;
  private: boolean;
  fork: boolean;
  archived: boolean;
  canPush: boolean;
  url: string;
};
export type State = { accounts: Account[]; git: Profile; profiles: Record<string, Profile> };
export type LocalStatus = { changes: number; unpushed: number; stashes: number };
export type RunEvent = { type: 'data'; value: number[] } | { type: 'exit'; value: number };
export type FolderPreview = {
  hasRemote: boolean;
  hasCommits: boolean;
  files: number;
  sensitive: string[];
};
export type Update = { version: string; url: string; canInstall: boolean };
export type Size = { cols: number; rows: number };
export type RunOptions = Size & {
  argv: string[];
  cwd: string | null;
  login: string | null;
  inAppBrowser: boolean;
};
