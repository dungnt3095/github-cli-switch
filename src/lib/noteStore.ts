// Thư mục ghi chú và bản nháp chưa lưu của từng repo, để không mất chữ khi chuyển chỗ.
import { readStored, writeStored } from './storage';

export type Draft = { title: string; content: string };
type Drafts = Record<string, Draft>; // khoá là tên file, rỗng cho ghi chú mới

export const noteFolder = {
  get: (repo: string): string | null => readStored<Record<string, string>>('noteFolders', {})[repo] ?? null,
  set: (repo: string, dir: string) =>
    writeStored('noteFolders', { ...readStored<Record<string, string>>('noteFolders', {}), [repo]: dir }),
};

export const drafts = {
  all: (repo: string) => readStored<Drafts>(`noteDrafts:${repo}`, {}),
  set: (repo: string, name: string, draft: Draft | null) => {
    const next = { ...drafts.all(repo) };
    if (draft) next[name] = draft;
    else delete next[name];
    writeStored(`noteDrafts:${repo}`, next);
  },
};
