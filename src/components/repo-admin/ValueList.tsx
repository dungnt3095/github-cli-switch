import { Pencil, Trash2 } from 'lucide-react';
import { Box, Button, Heading, Row, Text } from '@/components/common';
import type { useActionsConfig } from '@/hooks/useActionsConfig';
import { useI18n } from '@/i18n/useI18n';

type Props = { config: ReturnType<typeof useActionsConfig>; secret?: boolean };

export function ValueList({ config, secret = false }: Props) {
  const { t } = useI18n();
  const items = config.values?.[secret ? 'secrets' : 'variables'];
  return (
    <Box className="border-t pt-2">
      <Heading as="h4">{t(secret ? 'secretsLabel' : 'variablesLabel')}</Heading>
      {items?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noValues')}
        </Text>
      )}
      {items?.map((item) => (
        <Row key={item.name} gap={2} className="py-0.5">
          <Text as="span" size="xs" truncate className="selectable w-48 shrink-0 font-mono">
            {item.name}
          </Text>
          <Text as="span" size="xs" tone="muted" truncate className="selectable min-w-0 flex-1 font-mono">
            {item.value ?? '••••••••'}
          </Text>
          <Button
            variant="ghost"
            size="icon-xs"
            title={t('editValue')}
            aria-label={t('editValue')}
            onClick={() => config.edit(secret, item)}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            title={t('drop')}
            aria-label={t('drop')}
            onClick={() => config.remove(secret, item)}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </Row>
      ))}
    </Box>
  );
}
