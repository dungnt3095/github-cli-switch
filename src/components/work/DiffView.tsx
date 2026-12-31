import { cn } from 'cn';
import { useEffect, useState } from 'react';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import { api, type Change } from '@/lib/api';

const tone = (line: string) => {
  if (line.startsWith('@@')) return 'text-sky-700';
  if (line.startsWith('+') && !line.startsWith('+++')) return 'bg-emerald-50 text-emerald-800';
  if (line.startsWith('-') && !line.startsWith('---')) return 'bg-red-50 text-red-800';
  return 'text-muted-foreground';
};

export function DiffView({ dir, file }: { dir: string; file: Change }) {
  const { t } = useI18n();
  const [diff, setDiff] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    api
      .workDiff(dir, file.path, file.kind === '?')
      .then((text) => alive && setDiff(text))
      .catch((error) => alive && setDiff(errorText(t, error)));
    return () => {
      alive = false;
    };
  }, [dir, file.path, file.kind, t]);

  if (diff === null) return <p className="p-2 text-xs">{t('loading')}</p>;
  return (
    <pre className="selectable max-h-64 overflow-auto rounded-md border bg-white p-2 font-mono text-[11.5px]">
      {diff
        ? diff.split('\n').map((line, i) => (
            <div key={i} className={cn('min-h-4', tone(line))}>
              {line}
            </div>
          ))
        : t('noDiff')}
    </pre>
  );
}
