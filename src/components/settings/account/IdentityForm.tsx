import { UserRound } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button, Grid, Input, Label, Row, Text } from '@/components/common';
import { SettingsCard } from '@/components/settings/SettingsCard';
import type { Fail } from '@/hooks/useNotify';
import { useProfileForm } from '@/hooks/useProfileForm';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';

type Props = { login: string; state: State; onChanged: () => Promise<unknown>; fail: Fail };

export function IdentityForm({ login, state, onChanged, fail }: Props) {
  const { t } = useI18n();
  const { form, note, change, submit } = useProfileForm({ login, state, onChanged, fail });
  const active = state.accounts.find((a) => a.login === login)?.active;
  // Tài khoản đang dùng thì lưu xong phải ghi luôn vào git config.
  const save = (event: FormEvent) => {
    event.preventDefault();
    submit(active ? 'switch' : 'save');
  };
  return (
    <SettingsCard icon={UserRound} title={t('statusIdentity')} note={t('identityCardNote')}>
      <Grid as="form" gap={2} onSubmit={save}>
        {(['name', 'email'] as const).map((field) => (
          <Grid key={field} gap={1}>
            <Label htmlFor={`account-${field}`}>{`user.${field}`}</Label>
            <Input
              id={`account-${field}`}
              type={field === 'email' ? 'email' : 'text'}
              required
              className="h-8 text-xs"
              value={form[field]}
              onChange={(e) => change({ [field]: e.target.value })}
            />
          </Grid>
        ))}
        {note && (
          <Text size="xs" tone="muted">
            {t(note)}
          </Text>
        )}
        <Row gap={2}>
          <Button id="account-save" type="submit" size="sm">
            {t('saveValue')}
          </Button>
        </Row>
      </Grid>
    </SettingsCard>
  );
}
