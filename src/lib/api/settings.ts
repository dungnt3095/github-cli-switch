import { invoke } from '@tauri-apps/api/core';

export type ConfigEntry = { key: string; value: string };
export type SshKey = { name: string; fingerprint: string; publicKey: string; hosts: string[] };

export type AccountInfo = {
  orgs: { login: string; role: string }[] | null;
  scopes: string[];
  helper: boolean;
  gpgKeys: number;
};

export const settingsApi = {
  accountInfo: (login: string) => invoke<AccountInfo>('account_info', { login }),
  setCredentialHelper: (on: boolean) => invoke<void>('set_credential_helper', { on }),
  configList: () => invoke<ConfigEntry[]>('config_list'),
  configSet: (key: string, value: string) => invoke<void>('config_set', { key, value }),
  openGitconfig: () => invoke<void>('open_gitconfig'),
  sshList: () => invoke<SshKey[]>('ssh_list'),
  sshCreate: (name: string, comment: string, passphrase: string) =>
    invoke<void>('ssh_create', { name, comment, passphrase }),
  sshRemove: (name: string) => invoke<void>('ssh_remove', { name }),
  toolVersions: () => invoke<[string, string]>('tool_versions'),
};
