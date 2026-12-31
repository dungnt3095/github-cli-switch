import { useCommandRows } from '@/hooks/useCommandRows';
import { Box, Button, Details, Row, Text } from '@/components/common';
import { cn } from 'cn';
import { ChevronRight, Play } from 'lucide-react';
import type { CommandGroup } from '@/data/catalog';
import type { Command } from '@/hooks/useRunner';
import { useI18n } from '@/i18n/useI18n';

type Props = {
  groups: CommandGroup[];
  repo: string;
  query: string;
  open: boolean;
  onRun: (command: Command) => void;
};

export function CommandGroupList({ groups, repo, query, open, onRun }: Props) {
  const { t } = useI18n();
  const found = useCommandRows(groups, repo, query);
  return found.map(({ key, title, rows }) => {
    return (
      // Đổi từ khoá thì mở hết nhóm có kết quả.
      <Details
        key={`${key}-${Boolean(query)}`}
        open={open || Boolean(query)}
        className="group"
        summaryClassName="flex cursor-pointer list-none items-center gap-1 py-1.5 font-semibold"
        summary={
          <>
            <ChevronRight className="size-4 group-open:rotate-90" />
            {title} ({rows.length})
          </>
        }
      >
        {rows.map((c) => (
          <Row justify="between" gap={3} panel key={c.cmd} className="mb-1.5 px-3 py-2">
            <Box className="min-w-0">
              <Text as="code" className="text-[12.5px] wrap-anywhere">
                {c.cmd}
              </Text>
              <Text tone="muted" className={cn('mt-0.5 text-[12.5px]', c.danger && 'text-destructive')}>
                {c.danger && '⚠ '}
                {c.desc}
              </Text>
            </Box>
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
          </Row>
        ))}
      </Details>
    );
  });
}
