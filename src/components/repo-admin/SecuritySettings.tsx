import { ShieldCheck } from 'lucide-react';
import { Switch } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { Security } from '@/lib/api';
import { Loading } from './Loading';

export function SecuritySettings({ to, fail }: { to: Target; fail: Fail }) {
  const { t } = useI18n();
  const section = useAdminSection<Security>(to, { kind: 'security' }, fail);
  const security = section.data;
  if (!security) return <Loading failed={section.failed} onRetry={section.reload} />;
  const rows = [
    ['alerts', 'alertsLabel', security.alerts],
    ['fixes', 'fixesLabel', security.fixes],
    // Repo riêng tư gói miễn phí không có mục này.
    ...(security.scanning
      ? [['secretScanning', 'scanningLabel', security.scanning === 'enabled'] as const]
      : []),
  ] as const;
  return (
    <SettingsCard icon={ShieldCheck} title={t('pageSecurity')}>
      {rows.map(([kind, label, on]) => (
        <SettingsRow key={kind} title={t(label)}>
          <Switch
            id={`security-${kind}`}
            label={t(label)}
            checked={on}
            onChange={(next) => !section.busy && section.run({ kind, on: next })}
          />
        </SettingsRow>
      ))}
    </SettingsCard>
  );
}
