import { cn } from 'cn';
import { ChevronRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CommandGroup } from '@/data/catalog';
import type { Command } from '@/hooks/useRunner';
import { useI18n } from '@/i18n/useI18n';
import { fill } from '@/lib/template.js';

type Props = {
  groups: CommandGroup[];
  repo: string;
  query: string;
  open: boolean;
  onRun: (command: Command) => void;
};

export function CommandGroupList({ groups, repo, query, open, onRun }: Props) {
  const { t, lang } = useI18n();
  return groups.map((group) => {
    const rows = group.items
      .map((c) => ({ cmd: fill(c.cmd, repo, lang), desc: fill(c[lang], repo), danger: Boolean(c.danger) }))
      .filter((c) => `${group.title[lang]} ${c.cmd} ${c.desc}`.toLowerCase().includes(query));
    if (!rows.length) return null;
    return (
      // Đổi từ khoá thì mở hết nhóm có kết quả.
      <details key={`${group.title.en}-${Boolean(query)}`} open={open || Boolean(query)} className="group">
        <summary className="flex cursor-pointer list-none items-center gap-1 py-1.5 font-semibold">
          <ChevronRight className="size-4 group-open:rotate-90" />
          {group.title[lang]} ({rows.length})
        </summary>
        {rows.map((c) => (
          <div
            key={c.cmd}
            className="mb-1.5 flex items-center justify-between gap-3 rounded-lg border bg-white px-3 py-2"
          >
            <div className="min-w-0">
              <code className="text-[12.5px] wrap-anywhere">{c.cmd}</code>
              <p className={cn('mt-0.5 text-[12.5px] text-muted-foreground', c.danger && 'text-destructive')}>
                {c.danger && '⚠ '}
                {c.desc}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="run text-primary"
              aria-label={`${t('run')} ${c.cmd}`}
              onClick={() => onRun(c)}
            >
              <Play />
              {t('run')}
            </Button>
          </div>
        ))}
      </details>
    );
  });
}
