import { useCommitSearch } from '@/hooks/useCommitSearch';
import { Box, PlainButton, Row, Text } from '@/components/common';
import { cn } from 'cn';
import { Copy } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { useI18n } from '@/i18n/useI18n';
import type { Commit } from '@/lib/api';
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
  const { layout, searching, matches } = useCommitSearch(commits, query);
  if (commits.length === 0)
    return (
      <Text tone="muted" className="p-3">
        {t('noCommits')}
      </Text>
    );

  return (
    <Box as="ul" className="min-h-0 flex-1 overflow-y-auto">
      {commits.map((c, i) =>
        searching && !matches(c) ? null : (
          <Row
            as="li"
            key={c.hash}
            style={{ height: ROW }}
            className={cn('border-b', c.hash === selected && 'bg-secondary')}
          >
            {/* Đang tìm thì các dòng không liền nhau nên không vẽ đồ thị. */}
            {graph && !searching && <GraphCell row={layout.rows[i]} width={layout.width} />}
            <PlainButton
              className="commit min-w-0 flex-1 px-2 text-left"
              title={c.body || c.subject}
              onClick={() => onSelect(c.hash)}
            >
              <Row as="span" gap={1.5}>
                <Text as="span" truncate weight="semibold">
                  {c.subject}
                </Text>
                {c.refs.slice(0, 2).map((ref) => (
                  <Text
                    as="span"
                    truncate
                    size="tiny"
                    tone="primary"
                    key={ref}
                    className="max-w-28 shrink-0 rounded bg-secondary px-1"
                  >
                    {ref.replace('HEAD -> ', '').replace('tag: ', '')}
                  </Text>
                ))}
              </Row>
              <Row as="span" gap={1.5} className="text-[11px] text-muted-foreground">
                <Avatar login={c.author} className="size-4 text-[9px]" />
                <Text as="span" truncate>
                  {c.author} · {ago(c.time, lang)}
                </Text>
              </Row>
            </PlainButton>
            <Text as="code" size="small" tone="muted">
              {c.hash.slice(0, 7)}
            </Text>
            <PlainButton
              className="px-2 hover:text-primary"
              title={t('copy')}
              aria-label={`${t('copy')} ${c.hash.slice(0, 7)}`}
              onClick={() => onCopy(c.hash)}
            >
              <Copy className="size-3.5" />
            </PlainButton>
          </Row>
        ),
      )}
    </Box>
  );
}
