import { Users } from 'lucide-react';
import { Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { Team } from '@/lib/api';

export function TeamsCard({ to, fail }: { to: Target; fail: Fail }) {
  const { t } = useI18n();
  const teams = useAdminSection<Team[]>(to, { kind: 'teams' }, fail);
  return (
    <SettingsCard icon={Users} title={t('teamsTitle')}>
      {teams.data?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noTeams')}
        </Text>
      )}
      {teams.data?.map((team) => (
        <SettingsRow key={team.slug} title={team.name}>
          <Text as="span" size="xs" tone="muted">
            {team.permission}
          </Text>
        </SettingsRow>
      ))}
    </SettingsCard>
  );
}
