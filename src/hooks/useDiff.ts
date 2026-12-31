import { useEffect, useState } from 'react';
import type { Selection } from '@/components/git/types';
import { api, type Change } from '@/lib/api';
import { parseDiff } from '@/lib/diff';
import type { WorkTree } from './useWorkTree';

/** Diff của lựa chọn hiện tại; với commit thì kèm danh sách file để chọn. */
export function useDiff(work: WorkTree, selection: Selection | null) {
  const { dir, version } = work;
  const hash = selection?.type === 'commit' ? selection.hash : null;
  const [commit, setCommit] = useState<{ hash: string; files: Change[] } | null>(null);
  const [picked, setPicked] = useState('');
  const [found, setFound] = useState<{ key: string; diff: ReturnType<typeof parseDiff> } | null>(null);
  const files = commit && commit.hash === hash ? commit.files : [];
  const path =
    selection?.type === 'work'
      ? selection.file.path
      : ((files.find((f) => f.path === picked) ?? files[0])?.path ?? '');
  const staged = selection?.type === 'work' && selection.staged;
  const untracked = selection?.type === 'work' && selection.file.work === '?';
  const key = [dir, hash, path, staged].join('\n');

  useEffect(() => {
    if (!dir || !hash) return;
    let alive = true;
    api
      .commitFiles(dir, hash)
      .then((files) => alive && setCommit({ hash, files }))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [dir, hash]);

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

  return { files, path, setPath: setPicked, diff: found?.key === key ? found.diff : null };
}
