import { cn } from 'cn';
import { useI18n } from '@/i18n/useI18n';
import type { parseDiff } from '@/lib/diff';

const tones = {
  hunk: 'bg-secondary text-muted-foreground',
  add: 'bg-emerald-50 text-emerald-900',
  del: 'bg-red-50 text-red-900',
  same: '',
};
const signs = { hunk: '', add: '+', del: '-', same: ' ' };

export function DiffLines({ lines }: { lines: ReturnType<typeof parseDiff>['lines'] }) {
  const { t } = useI18n();
  if (lines.length === 0) return <p className="p-3 text-xs text-muted-foreground">{t('noDiff')}</p>;
  return (
    <div className="selectable min-h-0 flex-1 overflow-auto font-mono text-[11.5px]">
      <div className="min-w-max">
        {lines.map((line, i) => (
          <div key={i} className={cn('flex min-h-4 whitespace-pre', tones[line.kind])}>
            <span className="w-9 shrink-0 pr-1 text-right text-muted-foreground select-none">{line.old}</span>
            <span className="w-9 shrink-0 pr-1 text-right text-muted-foreground select-none">{line.new}</span>
            <span className="w-3 shrink-0 select-none">{signs[line.kind]}</span>
            <span className="pr-2">{line.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
