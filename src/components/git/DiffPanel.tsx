import { FileCode } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useDiff } from '@/hooks/useDiff';
import { DiffLines } from './DiffLines';
import type { Selection } from './types';

export function DiffPanel({ work, selection }: { work: WorkTree; selection: Selection | null }) {
  const { t } = useI18n();
  const { files, path, setPath, diff } = useDiff(work, selection);
  if (!selection) return <p className="m-auto p-4 text-center text-muted-foreground">{t('pickDiff')}</p>;

  return (
    <>
      <div className="flex shrink-0 items-center gap-2 border-b px-2 py-1.5">
        <FileCode className="size-4 shrink-0 text-primary" />
        {selection.type === 'commit' ? (
          <select
            id="commit-file"
            aria-label={t('changedFiles')}
            className="min-w-0 flex-1 rounded-md border bg-white px-1 py-0.5 text-xs"
            value={path}
            onChange={(e) => setPath(e.target.value)}
          >
            {files.map((f) => (
              <option key={f.path} value={f.path}>
                {f.index} · {f.path}
              </option>
            ))}
          </select>
        ) : (
          <span className="selectable min-w-0 flex-1 truncate text-xs font-semibold">{path}</span>
        )}
        {diff && (
          <>
            <span className="rounded bg-emerald-100 px-1.5 text-xs font-bold text-emerald-700">
              +{diff.added}
            </span>
            <span className="rounded bg-red-100 px-1.5 text-xs font-bold text-red-700">-{diff.removed}</span>
          </>
        )}
      </div>
      {!diff ? <p className="p-3 text-xs">{t('loading')}</p> : <DiffLines lines={diff.lines} />}
    </>
  );
}
