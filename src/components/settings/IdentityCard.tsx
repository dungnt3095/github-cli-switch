import { cn } from 'cn';
import { Pencil, Plus, User } from 'lucide-react';
import { Button, Grid, PlainButton, Row, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';
import { SettingsCard } from './SettingsCard';

type Props = {
  state: State;
  onUse: (login: string) => void;
  busy: boolean;
  onEdit: (login: string) => void;
  onLogin: () => void;
};

/** Mỗi tài khoản gh một danh tính user.name / email; bấm để dùng. */
export function IdentityCard({ state, onUse, busy, onEdit, onLogin }: Props) {
  const { t } = useI18n();
  return (
    <SettingsCard icon={User} title={t('identityTitle')} note={t('identityNote')}>
      <Grid gap={2} className="grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]">
        {state.accounts.map(({ login, active }) => {
          const profile = state.profiles[login];
          const used = active && profile?.name === state.git.name && profile?.email === state.git.email;
          return (
            <Row key={login} gap={1} className={cn('rounded-lg border p-2', used && 'border-primary')}>
              <PlainButton
                id={`identity-${login}`}
                className="min-w-0 flex-1 text-left"
                aria-pressed={used}
                disabled={busy}
                onClick={() => onUse(login)}
              >
                <Text size="sm" weight="semibold" truncate>
                  {login}
                </Text>
                <Text size="xs" tone="muted" truncate>
                  {profile ? `${profile.name} <${profile.email}>` : t('noIdentity')}
                </Text>
                {used && (
                  <Text size="tiny" className="text-primary">
                    {t('active')}
                  </Text>
                )}
              </PlainButton>
              <Button
                variant="outline"
                size="icon-xs"
                title={t('editProfile')}
                aria-label={t('editProfile')}
                onClick={() => onEdit(login)}
              >
                <Pencil />
              </Button>
            </Row>
          );
        })}
        <PlainButton
          className="flex items-center justify-center gap-1 rounded-lg border border-dashed p-3 text-sm hover:bg-secondary"
          onClick={onLogin}
        >
          <Plus className="size-4" />
          {t('addAccount')}
        </PlainButton>
      </Grid>
    </SettingsCard>
  );
}
