import { UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button, Grid, Input, Label } from '@/components/common';
import { SettingsCard } from '@/components/settings/SettingsCard';
import { useUser } from '@/hooks/useUser';
import { useI18n } from '@/i18n/useI18n';
import type { ProfileFields } from '@/lib/api/user';
import { Loading } from '@/components/repo-admin/Loading';
import { GrantScope } from './GrantScope';
import { hasScope, type PersonalProps } from './types';

const fields = [
  ['name', 'profileName'],
  ['bio', 'profileBio'],
  ['company', 'profileCompany'],
  ['location', 'profileLocation'],
  ['blog', 'profileBlog'],
  ['twitter_username', 'profileTwitter'],
] as const;

export function ProfileCard(props: PersonalProps) {
  const { t } = useI18n();
  const user = useUser<Partial<Record<keyof ProfileFields, string | null>>>(
    props.login,
    'profile',
    props.app.fail,
  );
  const [edited, setEdited] = useState<Partial<ProfileFields>>({});
  const allowed = hasScope(props.scopes, 'user');
  const values = Object.fromEntries(
    fields.map(([key]) => [key, edited[key] ?? user.data?.[key] ?? '']),
  ) as ProfileFields;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (user.busy || !allowed || !Object.keys(edited).length) return;
    if (await user.run({ kind: 'profile', fields: values }, t('saved'))) setEdited({});
  };
  return (
    <SettingsCard icon={UserRound} title={t('profileTitle')} note={t('profileNote')}>
      {!allowed && <GrantScope {...props} scope="user" />}
      {!user.data && <Loading failed={user.failed} onRetry={user.reload} />}
      {user.data && (
        <Grid as="form" gap={2} onSubmit={submit}>
          {fields.map(([key, label]) => (
            <Grid key={key} gap={1}>
              <Label htmlFor={`profile-${key}`}>{t(label)}</Label>
              <Input
                id={`profile-${key}`}
                className="h-8 text-xs"
                disabled={user.busy}
                value={values[key]}
                onChange={(e) => setEdited({ ...edited, [key]: e.target.value })}
              />
            </Grid>
          ))}
          <Button
            id="profile-save"
            type="submit"
            size="sm"
            className="justify-self-start"
            disabled={user.busy || !allowed || !Object.keys(edited).length}
          >
            {t('saveValue')}
          </Button>
        </Grid>
      )}
    </SettingsCard>
  );
}
