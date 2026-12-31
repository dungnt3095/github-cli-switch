import type { Change } from '@/lib/api';

/** Đang xem diff của gì: một file trong thư mục làm việc, hay một commit. */
export type Selection =
  { type: 'work'; file: Change; staged: boolean } | { type: 'commit'; hash: string; path?: string };
export type Ask = (request: {
  title: string;
  text: string;
  confirm: string;
  action: () => Promise<unknown>;
}) => void;

export const kindColors: Record<string, string> = {
  M: 'bg-amber-100 text-amber-700',
  A: 'bg-emerald-100 text-emerald-700',
  '?': 'bg-emerald-100 text-emerald-700',
  D: 'bg-red-100 text-red-700',
  U: 'bg-red-100 text-red-700',
  R: 'bg-sky-100 text-sky-700',
};
