import { invoke } from '@tauri-apps/api/core';

export type FileContent = { kind: 'text'; text: string } | { kind: 'binary' } | { kind: 'tooBig' };

export const filesApi = {
  filesList: (dir: string) => invoke<string[]>('files_list', { dir }),
  /** `path` tương đối so với thư mục repo. */
  filesRead: (dir: string, path: string) => invoke<FileContent>('files_read', { dir, path }),
};
