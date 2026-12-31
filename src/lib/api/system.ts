import { invoke } from '@tauri-apps/api/core';
import type { FolderPreview, LocalStatus, Profile } from './types';

export const systemApi = {
  copy: (text: string) => invoke<void>('copy', { text }),
  open: (url: string) => invoke<void>('open', { url }),
  openLogin: (title: string) => invoke<void>('open_login', { title }),
  closeLogin: () => invoke<void>('close_login'),
  pickFolder: (title: string, start: string | null) => invoke<string | null>('pick_folder', { title, start }),
  homeDir: () => invoke<string>('home_dir'),
  joinPath: (parent: string, name: string) => invoke<string>('join_path', { parent, name }),
  dirExists: (path: string) => invoke<boolean>('dir_exists', { path }),
  openFolder: (path: string) => invoke<void>('open_folder', { path }),
  openVscode: (path: string) => invoke<void>('open_vscode', { path }),
  setIdentity: (dir: string, profile: Profile) => invoke<void>('set_identity', { dir, profile }),
  inspectRepo: (dir: string, fullName: string) => invoke<LocalStatus>('inspect_repo', { dir, fullName }),
  inspectFolder: (dir: string) => invoke<FolderPreview>('inspect_folder', { dir }),
  prepareFolder: (dir: string, profile: Profile | null, accepted: string[]) =>
    invoke<void>('prepare_folder', { dir, profile, accepted }),
  checkClone: (dir: string, fullName: string) => invoke<void>('check_clone', { dir, fullName }),
  trashRepo: (dir: string, fullName: string) => invoke<void>('trash_repo', { dir, fullName }),
};
