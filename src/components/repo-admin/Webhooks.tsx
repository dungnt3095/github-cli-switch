import { Trash2, Webhook } from 'lucide-react';
import { Box, Button, Row, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsCard } from '@/components/settings/SettingsCard';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { Hook } from '@/lib/api';
import { HookForm } from './HookForm';

export function Webhooks({ to, ask, fail }: { to: Target; ask: Ask; fail: Fail }) {
  const { t } = useI18n();
  const hooks = useAdminSection<Hook[]>(to, { kind: 'hooks' }, fail);
  const remove = (hook: Hook) =>
    ask({
      title: t('removeHookTitle'),
      text: hook.config.url,
      confirm: t('drop'),
      action: () => hooks.run({ kind: 'deleteHook', id: hook.id }),
    });
  return (
    <SettingsCard icon={Webhook} title={t('pageHooks')} note={t('hooksNote')}>
      {hooks.data?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noHooks')}
        </Text>
      )}
      {hooks.data?.map((hook) => (
        <Row key={hook.id} gap={2} className="border-t pt-2">
          <Box className="min-w-0 flex-1">
            <Text size="xs" truncate className="selectable font-mono">
              {hook.config.url}
            </Text>
            <Text size="xs" tone="muted" truncate>
              {t(hook.active ? 'hookActive' : 'hookInactive')} · {hook.events.join(', ')}
            </Text>
          </Box>
          <Button
            variant="outline"
            size="sm"
            onClick={() => hooks.run({ kind: 'pingHook', id: hook.id }, t('pinged'))}
          >
            {t('pingHook')}
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            title={t('drop')}
            aria-label={t('drop')}
            onClick={() => remove(hook)}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </Row>
      ))}
      <HookForm hooks={hooks} />
    </SettingsCard>
  );
}
