import { cn } from 'cn';
import { useState } from 'react';
import { useI18n } from '@/i18n/useI18n';
import type { Change } from '@/lib/api';
import { DiffView } from './DiffView';

const colors: Record<string, string> = {
  M: 'text-amber-600',
  A: 'text-emerald-600',
  '?': 'text-emerald-600',
  D: 'text-red-600',
  U: 'text-red-600',
  R: 'text-sky-600',
};

type Props = {
  dir: string;
  files: Change[];
  skipped: Set<string>;
  onSkip: (skipped: Set<string>) => void;
};

export function ChangeList({ dir, files, skipped, onSkip }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (path: string) => {
    const next = new Set(skipped);
    if (!next.delete(path)) next.add(path);
    onSkip(next);
  };
  const allChosen = files.every((f) => !skipped.has(f.path));

  return (
    <div>
      <label className="flex items-center gap-2 border-b py-1 text-xs font-semibold">
        <input
          type="checkbox"
          checked={allChosen}
          onChange={() => onSkip(new Set(allChosen ? files.map((f) => f.path) : []))}
        />
        {t('selectAll', files.length)}
      </label>
      <ul>
        {files.map((file) => (
          <li key={file.path} className="border-b py-1">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                aria-label={file.path}
                checked={!skipped.has(file.path)}
                onChange={() => toggle(file.path)}
              />
              <button
                className="change min-w-0 flex-1 text-left font-mono text-xs wrap-anywhere"
                aria-expanded={open === file.path}
                onClick={() => setOpen(open === file.path ? null : file.path)}
              >
                {file.from ? `${file.from} → ${file.path}` : file.path}
              </button>
              <span className={cn('font-mono font-bold', colors[file.kind])} title={t('changeKinds')}>
                {file.kind === '?' ? 'A' : file.kind}
              </span>
            </div>
            {open === file.path && <DiffView dir={dir} file={file} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
