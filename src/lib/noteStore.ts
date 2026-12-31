// Thư mục ghi chú và bản nháp chưa lưu của từng repo, để không mất chữ khi chuyển chỗ.
import { readStored, writeStored } from './storage';

/** Bản nháp cũ không có nội dung gốc để đối chiếu khi mở lại. */
export type Draft = { title: string; content: string; base?: string };
type Drafts = Record<string, Draft>; // khoá là tên file, rỗng cho ghi chú mới

export const noteFolder = {
  get: (repo: string): string | null => readStored<Record<string, string>>('noteFolders', {})[repo] ?? null,
  set: (repo: string, dir: string) =>
    writeStored('noteFolders', { ...readStored<Record<string, string>>('noteFolders', {}), [repo]: dir }),
};

/** Hai thư mục có file cùng tên thì bản nháp vẫn riêng. Ghi chú mới chưa thuộc thư mục nào. */
const keyOf = (dir: string | null, name: string) => (name ? `${dir}/${name}` : '');

function load(repo: string): Drafts {
  const all = readStored<Drafts>(`noteDrafts:${repo}`, {});
  const dir = noteFolder.get(repo);
  // Bản cũ chỉ ghi tên file (không có dấu phân cách): gán cho thư mục đang dùng, một lần rồi ghi lại,
  // để đổi thư mục sau đó bản nháp không chạy theo.
  const legacy = Object.keys(all).filter((key) => key && !/[\\/]/.test(key));
  if (!dir || legacy.length === 0) return all;
  for (const name of legacy) {
    all[keyOf(dir, name)] ??= all[name];
    delete all[name];
  }
  writeStored(`noteDrafts:${repo}`, all);
  return all;
}

export const drafts = {
  get: (repo: string, dir: string | null, name: string): Draft | undefined => load(repo)[keyOf(dir, name)],
  set: (repo: string, dir: string | null, name: string, draft: Draft | null) => {
    const next = load(repo);
    if (draft) next[keyOf(dir, name)] = draft;
    else delete next[keyOf(dir, name)];
    writeStored(`noteDrafts:${repo}`, next);
  },
  /** Tên các ghi chú trong thư mục này đang có bản nháp. */
  names: (repo: string, dir: string | null) =>
    new Set(
      Object.keys(load(repo))
        .filter((key) => key && key.startsWith(`${dir}/`))
        .map((key) => key.slice(`${dir}/`.length)),
    ),
  /** Sau khi lưu: chỉ bỏ bản nháp nếu không có gì được gõ thêm trong lúc chờ. */
  saved: (repo: string, dir: string, before: string | null, name: string, content: string) => {
    const next = load(repo);
    const key = keyOf(dir, before ?? '');
    const draft = next[key];
    delete next[key];
    if (draft && draft.content !== content) next[keyOf(dir, name)] = { ...draft, base: content };
    writeStored(`noteDrafts:${repo}`, next);
  },
};
