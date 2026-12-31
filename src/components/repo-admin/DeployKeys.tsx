import { Key, Trash2 } from 'lucide-react';
import { Box, Button, Row, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsCard } from '@/components/settings/SettingsCard';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { DeployKey } from '@/lib/api';
import { DeployKeyForm } from './DeployKeyForm';

export function DeployKeys({ to, ask, fail }: { to: Target; ask: Ask; fail: Fail }) {
  const { t } = useI18n();
  const keys = useAdminSection<DeployKey[]>(to, { kind: 'keys' }, fail);
  const remove = (key: DeployKey) =>
    ask({
      title: t('removeKeyTitle', key.title),
      text: t('removeKeyText'),
      confirm: t('drop'),
      action: () => keys.run({ kind: 'deleteKey', id: key.id }),
    });
  return (
    <SettingsCard icon={Key} title={t('pageKeys')} note={t('keysNote')}>
      {keys.data?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noDeployKeys')}
        </Text>
      )}
      {keys.data?.map((key) => (
        <Row key={key.id} gap={2} className="border-t pt-2">
          <Box className="min-w-0 flex-1">
            <Text size="sm" truncate>
              {key.title}
            </Text>
            <Text size="xs" tone="muted" truncate className="selectable font-mono">
              {key.key}
            </Text>
          </Box>
          <Text as="span" size="xs" tone="muted">
            {t(key.read_only ? 'readOnlyLabel' : 'readWriteLabel')}
          </Text>
          <Button
            variant="outline"
            size="icon-sm"
            title={t('drop')}
            aria-label={t('drop')}
            onClick={() => remove(key)}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </Row>
      ))}
      <DeployKeyForm keys={keys} />
    </SettingsCard>
  );
}
