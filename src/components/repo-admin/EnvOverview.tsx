import { Settings } from 'lucide-react';
import { Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useI18n } from '@/i18n/useI18n';
import type { Environment } from '@/lib/api';
import { branchChoices, rulesOf } from './envRuleValues';

export function EnvOverview({ env }: { env: Environment }) {
  const { t } = useI18n();
  const rules = rulesOf(env);
  const rows = [
    ['envBranches', t(branchChoices[rules.branches as keyof typeof branchChoices])],
    ['envWait', String(rules.waitTimer)],
    ['envReviewers', rules.reviewers.map((r) => r.name).join(', ') || t('none')],
    ['selfReviewLabel', t(rules.selfReview ? 'yes' : 'no')],
  ] as const;
  return (
    <SettingsCard icon={Settings} title={env.name}>
      {rows.map(([label, value]) => (
        <SettingsRow key={label} title={t(label)}>
          <Text as="span" size="xs" className="selectable">
            {value}
          </Text>
        </SettingsRow>
      ))}
    </SettingsCard>
  );
}
