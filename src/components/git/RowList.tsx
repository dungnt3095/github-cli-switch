import { Box, Flex, Row, Text } from '@/components/common';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export type RowItem = { id: string; title: string; note?: string; actions?: ReactNode };

export function RowList({ icon: Icon, rows, empty }: { icon: LucideIcon; rows: RowItem[]; empty: string }) {
  if (rows.length === 0)
    return (
      <Text tone="muted" className="p-3">
        {empty}
      </Text>
    );
  return (
    <Box as="ul" panel className="min-h-0 flex-1 overflow-y-auto">
      {rows.map((row) => (
        <Row as="li" gap={2} key={row.id} className="border-b px-3 py-2">
          <Icon className="size-4 shrink-0 text-primary" />
          <Text as="span" className="min-w-0 flex-1">
            <Text as="span" truncate weight="medium" className="selectable block">
              {row.title}
            </Text>
            {row.note && (
              <Text as="span" truncate size="xs" tone="muted" className="selectable block">
                {row.note}
              </Text>
            )}
          </Text>
          <Flex as="span" gap={1.5} className="shrink-0">
            {row.actions}
          </Flex>
        </Row>
      ))}
    </Box>
  );
}
