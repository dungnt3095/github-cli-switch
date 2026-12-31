import { ExternalLink, ListChecks } from 'lucide-react';
import { Button, Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { api, type Ruleset } from '@/lib/api';

export function Rulesets({ to, fail }: { to: Target; fail: Fail }) {
  const { t } = useI18n();
  const rulesets = useAdminSection<Ruleset[]>(to, { kind: 'rulesets' }, fail);
  const open = () => api.open(`https://github.com/${to.repo}/settings/rules`).catch(fail);
  return (
    <SettingsCard
      icon={ListChecks}
      title={t('rulesetsTitle')}
      action={
        <Button variant="outline" size="sm" onClick={open}>
          <ExternalLink />
          {t('openInGithub')}
        </Button>
      }
    >
      {rulesets.data?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noRulesets')}
        </Text>
      )}
      {rulesets.data?.map((ruleset) => (
        <SettingsRow key={ruleset.id} title={ruleset.name}>
          <Text as="span" size="xs" tone="muted">
            {ruleset.enforcement}
          </Text>
        </SettingsRow>
      ))}
    </SettingsCard>
  );
}
