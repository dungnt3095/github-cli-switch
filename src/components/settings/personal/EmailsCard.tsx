import { ExternalLink, Mail } from 'lucide-react';
import { Button, Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useUser } from '@/hooks/useUser';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import type { UserEmail } from '@/lib/api/user';
import { Loading } from '@/components/repo-admin/Loading';
import { GrantScope } from './GrantScope';
import { hasScope, type PersonalProps } from './types';

function Emails({ app, login }: PersonalProps) {
  const { t } = useI18n();
  const emails = useUser<UserEmail[]>(login, 'emails', app.fail);
  if (!emails.data) return <Loading failed={emails.failed} onRetry={emails.reload} />;
  return emails.data.map((item) => (
    <SettingsRow key={item.email} title={item.email}>
      <Text as="span" size="xs" tone="muted">
        {[item.primary && t('emailPrimary'), t(item.verified ? 'emailVerified' : 'emailUnverified')]
          .filter(Boolean)
          .join(' · ')}
      </Text>
    </SettingsRow>
  ));
}

export function EmailsCard(props: PersonalProps) {
  const { t } = useI18n();
  const open = () => api.open('https://github.com/settings/emails').catch(props.app.fail);
  return (
    <SettingsCard icon={Mail} title={t('emailsTitle')}>
      {hasScope(props.scopes, 'user:email') ? (
        <Emails {...props} />
      ) : (
        <GrantScope {...props} scope="user:email" />
      )}
      <Button variant="outline" size="sm" className="self-start" onClick={open}>
        <ExternalLink />
        {t('manageOnGithub')}
      </Button>
    </SettingsCard>
  );
}
