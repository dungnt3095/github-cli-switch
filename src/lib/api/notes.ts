import { invoke } from '@tauri-apps/api/core';

export type Note = { name: string; modified: number };

export const notesApi = {
  notesList: (dir: string) => invoke<Note[]>('notes_list', { dir }),
  notesRead: (dir: string, name: string) => invoke<string>('notes_read', { dir, name }),
  /** `expected` là nội dung lúc mở; null khi tạo file mới. */
  notesSave: (dir: string, name: string, content: string, expected: string | null) =>
    invoke<void>('notes_save', { dir, name, content, expected }),
  notesRemove: (dir: string, name: string) => invoke<void>('notes_remove', { dir, name }),
};
