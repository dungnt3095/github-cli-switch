import { Shield } from 'lucide-react';
import { useState } from 'react';
import { Select, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { Protection as Rules } from '@/lib/api';
import { Loading } from './Loading';
import { ProtectionRules } from './ProtectionRules';
import { Rulesets } from './Rulesets';

type Props = { to: Target; branches: string[]; initial: string; ask: Ask; fail: Fail };

export function Protection({ to, branches, initial, ask, fail }: Props) {
  const { t } = useI18n();
  const [branch, setBranch] = useState(initial);
  const rules = useAdminSection<Rules | null>(to, { kind: 'protection', branch }, fail);
  const active = useAdminSection<{ type: string }[]>(to, { kind: 'branchRules', branch }, fail);
  return (
    <>
      <SettingsCard icon={Shield} title={t('pageProtection')} note={t('protectionNote')}>
        <SettingsRow title={t('branchLabel')}>
          <Select
            id="protect-branch"
            aria-label={t('branchLabel')}
            className="h-8 w-52 text-xs"
            value={branch}
            options={branches.map((b): [string, string] => [b, b])}
            onChange={setBranch}
          />
        </SettingsRow>
        {active.failed && (
          <Text size="xs" tone="warning">
            {t('branchRulesUnknown')}
          </Text>
        )}
        {!!active.data?.length && (
          <Text size="xs" tone="muted">
            {t('branchRulesActive', [...new Set(active.data.map((rule) => rule.type))].join(', '))}
          </Text>
        )}
        {rules.ready ? (
          <ProtectionRules key={branch} branch={branch} rules={rules} ask={ask} />
        ) : (
          <Loading failed={rules.failed} onRetry={rules.reload} />
        )}
      </SettingsCard>
      <Rulesets to={to} fail={fail} />
    </>
  );
}
