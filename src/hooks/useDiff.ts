import { useEffect, useState } from 'react';
import type { Selection } from '@/components/git/types';
import { api, type Change } from '@/lib/api';
import { parseDiff } from '@/lib/diff';
import type { WorkTree } from './useWorkTree';

/** Diff của lựa chọn hiện tại; chọn commit mà chưa chọn file thì lấy file đầu. */
export function useDiff(work: WorkTree, selection: Selection | null, files: Change[]) {
  const { dir, version } = work;
  const hash = selection?.type === 'commit' ? selection.hash : null;
  const [found, setFound] = useState<{ key: string; diff: ReturnType<typeof parseDiff> } | null>(null);
  const path = selection?.type === 'work' ? selection.file.path : (selection?.path ?? files[0]?.path ?? '');
  const staged = selection?.type === 'work' && selection.staged;
  const untracked = selection?.type === 'work' && selection.file.work === '?';
  const key = [dir, hash, path, staged].join('\n');

  useEffect(() => {
    if (!dir || !path) return;
    let alive = true;
    const request = hash ? api.commitDiff(dir, hash, path) : api.workDiff(dir, path, staged, untracked);
    request
      .then((text) => alive && setFound({ key, diff: parseDiff(text) }))
      .catch(() => alive && setFound({ key, diff: parseDiff('') }));
    return () => {
      alive = false;
    };
  }, [dir, hash, path, staged, untracked, key, version]);

  return { path, diff: found?.key === key ? found.diff : null };
}
