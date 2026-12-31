import { ChevronRight, KeyRound } from 'lucide-react';
import { Button, Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import type { useAccountInfo } from '@/hooks/useAccountInfo';
import { useI18n } from '@/i18n/useI18n';

export function KeysCard({ info, onSsh }: { info: ReturnType<typeof useAccountInfo>; onSsh: () => void }) {
  const { t } = useI18n();
  return (
    <SettingsCard icon={KeyRound} title={t('keysTitle')} note={t('keysCardNote')}>
      <SettingsRow title={t('statusSsh')}>
        <Button id="account-ssh" variant="outline" size="sm" onClick={onSsh}>
          {t('keyCount', info.sshKeys ?? '…')}
          <ChevronRight />
        </Button>
      </SettingsRow>
      <SettingsRow title={t('statusGpg')}>
        <Text as="span" size="xs" tone="muted">
          {t('keyCount', info.data?.gpgKeys ?? '…')}
        </Text>
      </SettingsRow>
    </SettingsCard>
  );
}
