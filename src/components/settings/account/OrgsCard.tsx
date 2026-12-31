import { Building2, ExternalLink } from 'lucide-react';
import { Button, Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import type { useAccountInfo } from '@/hooks/useAccountInfo';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';

export function OrgsCard({ info, fail }: { info: ReturnType<typeof useAccountInfo>; fail: Fail }) {
  const { t } = useI18n();
  const data = info.data;
  const empty = data && !data.orgs ? 'orgsDenied' : data?.orgs?.length === 0 ? 'noOrgs' : null;
  return (
    <SettingsCard icon={Building2} title={t('orgsTitle')} note={t('orgsNote')}>
      {empty && (
        <Text size="xs" tone="muted">
          {t(empty)}
        </Text>
      )}
      {data?.orgs?.map((org) => (
        <SettingsRow key={org.login} title={org.login}>
          <Text as="span" size="xs" tone="muted">
            {t(org.role === 'admin' ? 'orgAdmin' : 'orgMember')}
          </Text>
          <Button
            variant="ghost"
            size="icon-xs"
            title={t('openOnGithub')}
            aria-label={t('openOnGithub')}
            onClick={() => api.open(`https://github.com/${org.login}`).catch(fail)}
          >
            <ExternalLink />
          </Button>
        </SettingsRow>
      ))}
    </SettingsCard>
  );
}
