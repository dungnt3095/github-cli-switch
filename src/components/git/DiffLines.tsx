import { Box, Flex, Text } from '@/components/common';
import { cn } from 'cn';
import { useI18n } from '@/i18n/useI18n';
import type { parseDiff } from '@/lib/diff';

const tones = {
  hunk: 'bg-secondary text-muted-foreground',
  add: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200',
  del: 'bg-red-50 dark:bg-red-500/15 text-red-900 dark:text-red-200',
  same: '',
};
const signs = { hunk: '', add: '+', del: '-', same: ' ' };

type Props = { lines: ReturnType<typeof parseDiff>['lines']; wrap: boolean };

export function DiffLines({ lines, wrap }: Props) {
  const { t } = useI18n();
  if (lines.length === 0)
    return (
      <Text size="xs" tone="muted" className="p-3">
        {t('noDiff')}
      </Text>
    );
  return (
    <Box className="selectable min-h-0 flex-1 overflow-auto font-mono text-[11.5px]">
      <Box className={wrap ? '' : 'min-w-max'}>
        {lines.map((line, i) => (
          <Flex
            key={i}
            className={cn('min-h-4', wrap ? 'whitespace-pre-wrap' : 'whitespace-pre', tones[line.kind])}
          >
            <Text as="span" tone="muted" className="w-9 shrink-0 pr-1 text-right select-none">
              {line.old}
            </Text>
            <Text as="span" tone="muted" className="w-9 shrink-0 pr-1 text-right select-none">
              {line.new}
            </Text>
            <Text as="span" className="w-3 shrink-0 select-none">
              {signs[line.kind]}
            </Text>
            <Text as="span" className={wrap ? 'min-w-0 flex-1 pr-2 wrap-anywhere' : 'pr-2'}>
              {line.text}
            </Text>
          </Flex>
        ))}
      </Box>
    </Box>
  );
}
