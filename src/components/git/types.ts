import type { Change } from '@/lib/api';

/** Đang xem diff của gì: một file trong thư mục làm việc, hay một commit. */
export type Selection =
  { type: 'work'; file: Change; staged: boolean } | { type: 'commit'; hash: string; path?: string };
export type Ask = (request: {
  title: string;
  text: string;
  confirm: string;
  /** Không phải thao tác xoá thì dùng nút màu chính. */
  tone?: 'primary';
  action: () => Promise<unknown>;
}) => void;

export const kindColors: Record<string, string> = {
  M: 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300',
  A: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
  '?': 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
  D: 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300',
  U: 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300',
  R: 'bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300',
};

export type GitTab =
  'code' | 'changes' | 'history' | 'terminal' | 'notes' | 'branches' | 'stash' | 'tags' | 'remote';
