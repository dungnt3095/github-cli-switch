import { cn } from 'cn';
import { Copy } from 'lucide-react';
import { useMemo } from 'react';
import { Avatar } from '@/components/Avatar';
import { useI18n } from '@/i18n/useI18n';
import type { Commit } from '@/lib/api';
import { layoutGraph } from '@/lib/graph';
import { ago } from '@/lib/time';
import { GraphCell, ROW } from './GraphCell';

type Props = {
  commits: Commit[];
  query: string;
  graph: boolean;
  selected: string | null;
  onSelect: (hash: string) => void;
  onCopy: (text: string) => void;
};

export function CommitList({ commits, query, graph, selected, onSelect, onCopy }: Props) {
  const { t, lang } = useI18n();
  const layout = useMemo(() => layoutGraph(commits), [commits]);
  const q = query.trim().toLowerCase();
  const matches = (c: Commit) => `${c.hash} ${c.subject} ${c.author}`.toLowerCase().includes(q);
  if (commits.length === 0) return <p className="p-3 text-muted-foreground">{t('noCommits')}</p>;

  return (
    <ul className="min-h-0 flex-1 overflow-y-auto">
      {commits.map((c, i) =>
        q && !matches(c) ? null : (
          <li
            key={c.hash}
            className={cn('flex items-center border-b', c.hash === selected && 'bg-secondary')}
            style={{ height: ROW }}
          >
            {/* Đang tìm thì các dòng không liền nhau nên không vẽ đồ thị. */}
            {graph && !q && <GraphCell row={layout.rows[i]} width={layout.width} />}
            <button
              className="commit min-w-0 flex-1 px-2 text-left"
              title={c.body || c.subject}
              onClick={() => onSelect(c.hash)}
            >
              <span className="flex items-center gap-1.5">
                <span className="truncate font-semibold">{c.subject}</span>
                {c.refs.slice(0, 2).map((ref) => (
                  <span
                    key={ref}
                    className="max-w-28 shrink-0 truncate rounded bg-secondary px-1 text-[10px] text-primary"
                  >
                    {ref.replace('HEAD -> ', '').replace('tag: ', '')}
                  </span>
                ))}
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Avatar login={c.author} className="size-4 text-[9px]" />
                <span className="truncate">
                  {c.author} · {ago(c.time, lang)}
                </span>
              </span>
            </button>
            <code className="text-[11px] text-muted-foreground">{c.hash.slice(0, 7)}</code>
            <button
              className="px-2 hover:text-primary"
              title={t('copy')}
              aria-label={`${t('copy')} ${c.hash.slice(0, 7)}`}
              onClick={() => onCopy(c.hash)}
            >
              <Copy className="size-3.5" />
            </button>
          </li>
        ),
      )}
    </ul>
  );
}
