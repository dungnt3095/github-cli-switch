import { Play } from 'lucide-react';
import { Select, Switch } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { ActionsConfig } from '@/lib/api';
import { Loading } from './Loading';

export function ActionsSettings({ to, fail }: { to: Target; fail: Fail }) {
  const { t } = useI18n();
  const section = useAdminSection<ActionsConfig>(to, { kind: 'actions' }, fail);
  const config = section.data;
  if (!config) return <Loading failed={section.failed} onRetry={section.reload} />;
  const allowed = config.allowed_actions ?? 'all';
  const workflow = config.workflow;
  const setWorkflow = (permissions: string, approve: boolean) =>
    section.run({ kind: 'workflow', permissions, approve });
  return (
    <SettingsCard icon={Play} title={t('pageActions')}>
      <SettingsRow title={t('actionsEnabledLabel')}>
        <Switch
          id="actions-enabled"
          label={t('actionsEnabledLabel')}
          checked={config.enabled}
          onChange={(enabled) => section.run({ kind: 'actionsEnabled', enabled, allowed })}
        />
      </SettingsRow>
      {config.enabled && (
        <SettingsRow title={t('allowedLabel')}>
          <Select
            id="actions-allowed"
            aria-label={t('allowedLabel')}
            className="h-8 w-64 text-xs"
            value={allowed}
            options={[
              ['all', t('allowedAll')],
              ['local_only', t('allowedLocal')],
              ['selected', t('allowedSelected')],
            ]}
            onChange={(next) => section.run({ kind: 'actionsEnabled', enabled: true, allowed: next })}
          />
        </SettingsRow>
      )}
      {config.enabled && workflow && (
        <>
          <SettingsRow title={t('tokenLabel')}>
            <Select
              id="actions-token"
              aria-label={t('tokenLabel')}
              className="h-8 w-40 text-xs"
              value={workflow.default_workflow_permissions}
              options={[
                ['read', t('tokenRead')],
                ['write', t('tokenWrite')],
              ]}
              onChange={(next) => setWorkflow(next, workflow.can_approve_pull_request_reviews)}
            />
          </SettingsRow>
          <SettingsRow title={t('approveLabel')}>
            <Switch
              id="actions-approve"
              label={t('approveLabel')}
              checked={workflow.can_approve_pull_request_reviews}
              onChange={(on) => setWorkflow(workflow.default_workflow_permissions, on)}
            />
          </SettingsRow>
        </>
      )}
    </SettingsCard>
  );
}
