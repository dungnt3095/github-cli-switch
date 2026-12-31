import { cn } from 'cn';
import type { Change } from '@/lib/api';
import { kindColors } from './types';

type Props = {
  title: string;
  staged: boolean;
  files: Change[];
  busy: boolean;
  selected: string | null;
  onSelect: (file: Change) => void;
  onToggle: (files: Change[]) => void;
};

/** Một nhóm file (đã staged hoặc chưa). Ô tick đánh dấu "đang staged". */
export function ChangeGroup({ title, staged, files, busy, selected, onSelect, onToggle }: Props) {
  return (
    <div className="mt-1.5">
      <label className="flex items-center gap-2 border-b py-1 text-xs font-semibold text-muted-foreground">
        <input
          type="checkbox"
          className={staged ? 'all-staged' : 'all-unstaged'}
          checked={staged}
          disabled={busy}
          onChange={() => onToggle(files)}
        />
        {title}
      </label>
      <ul>
        {files.map((file) => {
          const code = staged ? file.index : file.work;
          return (
            <li
              key={file.path}
              className={cn(
                'flex items-center gap-2 rounded px-0.5 py-0.5',
                selected === file.path && 'bg-secondary',
              )}
            >
              <input
                type="checkbox"
                aria-label={file.path}
                checked={staged}
                disabled={busy}
                onChange={() => onToggle([file])}
              />
              <span
                className={cn(
                  'w-5 shrink-0 rounded text-center font-mono text-xs font-bold',
                  kindColors[code],
                )}
              >
                {code === '?' ? 'A' : code}
              </span>
              <button
                className="change min-w-0 flex-1 truncate text-left text-xs"
                title={file.path}
                onClick={() => onSelect(file)}
              >
                {file.from ? `${file.from} → ${file.path}` : file.path}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
