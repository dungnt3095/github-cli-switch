import { Link } from 'lucide-react';
import { Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useLocalSettings } from '@/hooks/useLocalSettings';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';

export function Remotes({ folder, fail }: { folder: string; fail: Fail }) {
  const { t } = useI18n();
  const { data } = useLocalSettings(folder, fail);
  return (
    <SettingsCard icon={Link} title={t('pageRemotes')} note={t('remotesNote')}>
      {data?.remotes.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noRemotes')}
        </Text>
      )}
      {data?.remotes.map((remote) => (
        <SettingsRow key={remote.name} title={remote.name}>
          <Text as="span" size="xs" tone="muted" truncate className="selectable max-w-[70%] font-mono">
            {remote.url}
          </Text>
        </SettingsRow>
      ))}
    </SettingsCard>
  );
}
