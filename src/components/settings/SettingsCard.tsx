import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Box, Col, Heading, Row, Text } from '@/components/common';

type Props = { icon: LucideIcon; title: string; note?: string; action?: ReactNode; children: ReactNode };

export function SettingsCard({ icon: Icon, title, note, action, children }: Props) {
  return (
    <Col panel gap={2} className="shrink-0 p-3">
      <Row gap={2}>
        <Icon className="size-5 shrink-0 text-primary" />
        <Box className="min-w-0 flex-1">
          <Heading as="h3">{title}</Heading>
          {note && (
            <Text size="xs" tone="muted">
              {note}
            </Text>
          )}
        </Box>
        {action}
      </Row>
      {children}
    </Col>
  );
}

/** Một dòng: tên và giải thích bên trái, nút chỉnh bên phải. */
export function SettingsRow({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <Row gap={3} className="border-t pt-2">
      <Box className="min-w-0 flex-1">
        <Text size="sm">{title}</Text>
        {note && (
          <Text size="xs" tone="muted">
            {note}
          </Text>
        )}
      </Box>
      {children}
    </Row>
  );
}
