import { Rocket, X } from 'lucide-react';
import { Button, Input, Row, Select, Switch, Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import type { Target } from '@/hooks/useAdminSection';
import type { useEnvironments } from '@/hooks/useEnvironments';
import { useEnvRules } from '@/hooks/useEnvRules';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { Environment } from '@/lib/api';
import { BranchPolicies } from './BranchPolicies';
import { branchChoices, rulesOf } from './envRuleValues';

type Props = { to: Target; env: Environment; envs: ReturnType<typeof useEnvironments>; fail: Fail };

export function EnvRules({ to, env, envs, fail }: Props) {
  const { t } = useI18n();
  const saved = rulesOf(env);
  const form = useEnvRules(to, env, saved, envs.reload, fail);
  const values = form.values;
  return (
    <SettingsCard icon={Rocket} title={t('envRulesTab')}>
      <SettingsRow title={t('envBranches')}>
        <Select
          id="env-branches"
          aria-label={t('envBranches')}
          className="h-8 w-52 text-xs"
          value={values.branches}
          options={Object.entries(branchChoices).map(([value, key]): [string, string] => [value, t(key)])}
          onChange={(branches) => form.change({ branches })}
        />
      </SettingsRow>
      {/* Danh sách nhánh chỉ thêm được sau khi GitHub đã lưu chế độ "theo danh sách". */}
      {saved.branches === 'custom' && values.branches === 'custom' && (
        <BranchPolicies to={to} env={env.name} fail={fail} />
      )}
      <SettingsRow title={t('envWait')}>
        <Input
          id="env-wait"
          aria-label={t('envWait')}
          type="number"
          min={0}
          max={43200}
          className="h-8 w-24 text-xs"
          value={values.waitTimer}
          onChange={(e) => form.change({ waitTimer: Math.max(0, Math.floor(Number(e.target.value))) })}
        />
      </SettingsRow>
      <SettingsRow title={t('envReviewers')}>
        <Row wrap gap={1} justify="end">
          {values.reviewers.map((reviewer) => (
            <Button
              key={reviewer.id}
              variant="outline"
              size="xs"
              onClick={() => form.dropReviewer(reviewer.id)}
            >
              <Text as="span">{reviewer.name}</Text>
              <X />
            </Button>
          ))}
          <Input
            id="reviewer"
            aria-label={t('usernameLabel')}
            placeholder={t('usernameLabel')}
            className="h-7 w-44 text-xs"
            value={form.user}
            onChange={(e) => form.setUser(e.target.value)}
          />
          <Button
            variant="outline"
            size="xs"
            disabled={form.busy || !form.user.trim()}
            onClick={form.addReviewer}
          >
            {t('addReviewer')}
          </Button>
        </Row>
      </SettingsRow>
      <SettingsRow title={t('selfReviewLabel')}>
        <Switch
          id="self-review"
          label={t('selfReviewLabel')}
          checked={values.selfReview}
          onChange={(selfReview) => form.change({ selfReview })}
        />
      </SettingsRow>
      <Row as="form" onSubmit={form.save}>
        <Button id="rules-save" type="submit" size="sm" disabled={form.busy}>
          {t('saveRules')}
        </Button>
      </Row>
    </SettingsCard>
  );
}
