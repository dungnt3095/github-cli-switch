import { dictionaries, type Key, type Lang } from './dictionaries';

export type T = (key: Key, ...args: (string | number)[]) => string;

export const translator =
  (lang: Lang): T =>
  (key, ...args) =>
    dictionaries[lang][key].replace(/\{(\d)\}/g, (_, i) => String(args[Number(i)] ?? ''));

/** Lỗi từ Rust có dạng "E:khoá|chi tiết"; lỗi của gh/git thì giữ nguyên. */
export const errorText = (t: T, error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  const match = message.match(/^E:(\w+)(?:\|([\s\S]*))?$/);
  return match && match[1] in dictionaries.vi ? t(match[1] as Key, match[2] ?? '') : message;
};
