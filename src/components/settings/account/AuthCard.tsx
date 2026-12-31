import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Button, Row, Switch, Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import type { useAccountInfo } from '@/hooks/useAccountInfo';
import type { useAppController } from '@/hooks/useAppController';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';

type Props = {
  app: ReturnType<typeof useAppController>;
  login: string;
  info: ReturnType<typeof useAccountInfo>;
};

export function AuthCard({ app, login, info }: Props) {
  const { t } = useI18n();
  const ok = app.state?.accounts.find((a) => a.login === login)?.state === 'success';
  return (
    <SettingsCard icon={ShieldCheck} title={t('authTitle')} note={t('authNote')}>
      <SettingsRow title={t('ghCli')}>
        <Text as="span" size="xs" tone={ok ? 'muted' : 'danger'}>
          {t(ok ? 'connected' : 'tokenError')}
        </Text>
      </SettingsRow>
      <SettingsRow title={t('helperLabel')} note={t('helperNote')}>
        <Switch
          id="helper"
          label={t('helperLabel')}
          checked={info.data?.helper ?? false}
          onChange={info.setHelper}
        />
      </SettingsRow>
      <SettingsRow title={t('scopesLabel')} note={info.data?.scopes.join(', ')}>
        <Text as="span" size="xs" tone="muted">
          {info.data?.scopes.length ?? '…'}
        </Text>
      </SettingsRow>
      <Row gap={2} wrap>
        <Button variant="outline" size="sm" onClick={app.runner.login}>
          {t('relogin')}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => api.open('https://github.com/settings/tokens').catch(app.fail)}
        >
          <ExternalLink />
          {t('manageTokens')}
        </Button>
      </Row>
    </SettingsCard>
  );
}
