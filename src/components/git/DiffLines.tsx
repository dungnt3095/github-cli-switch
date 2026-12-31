import { Box, Flex, Text } from '@/components/common';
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
  if (lines.length === 0)
    return (
      <Text size="xs" tone="muted" className="p-3">
        {t('noDiff')}
      </Text>
    );
  return (
    <Box className="selectable min-h-0 flex-1 overflow-auto font-mono text-[11.5px]">
      <Box className="min-w-max">
        {lines.map((line, i) => (
          <Flex key={i} className={cn('min-h-4 whitespace-pre', tones[line.kind])}>
            <Text as="span" tone="muted" className="w-9 shrink-0 pr-1 text-right select-none">
              {line.old}
            </Text>
            <Text as="span" tone="muted" className="w-9 shrink-0 pr-1 text-right select-none">
              {line.new}
            </Text>
            <Text as="span" className="w-3 shrink-0 select-none">
              {signs[line.kind]}
            </Text>
            <Text as="span" className="pr-2">
              {line.text}
            </Text>
          </Flex>
        ))}
      </Box>
    </Box>
  );
}
