// Những gì app nhớ trên máy này (localStorage của webview).
import { api } from './api';

export const readStored = <V>(key: string, fallback: V): V =>
  JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;

export const writeStored = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

const folders = () => readStored<Record<string, string>>('folders', {}); // repo -> thư mục trên máy

export const setFolder = (repo: string, dir: string) => writeStored('folders', { ...folders(), [repo]: dir });

export const removeFolder = (repo: string) => {
  const all = folders();
  delete all[repo];
  writeStored('folders', all);
};

/** Thư mục đã bị xoá hoặc di chuyển thì coi như chưa clone. */
export async function folderOf(repo: string): Promise<string | null> {
  const dir = folders()[repo];
  return dir && (await api.dirExists(dir)) ? dir : null;
}

export const cloneParent = {
  // Khoá này trước đây lưu chuỗi thô, giữ nguyên để không mất lựa chọn cũ.
  get: () => localStorage.getItem('cloneParent'),
  set: (dir: string) => localStorage.setItem('cloneParent', dir),
};
