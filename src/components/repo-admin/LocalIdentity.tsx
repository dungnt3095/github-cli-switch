import { UserRound } from 'lucide-react';
import { Button, Grid, Input, Label } from '@/components/common';
import { SettingsCard } from '@/components/settings/SettingsCard';
import { useLocalSettings } from '@/hooks/useLocalSettings';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { Profile } from '@/lib/api';

type Props = { folder: string; login: string; profile?: Profile; fail: Fail };

export function LocalIdentity({ folder, login, profile, fail }: Props) {
  const { t } = useI18n();
  const local = useLocalSettings(folder, fail);
  const value = local.draft;
  return (
    <SettingsCard icon={UserRound} title={t('pageIdentity')} note={t('identityLocalNote')}>
      <Grid as="form" gap={2} onSubmit={local.save}>
        {(['name', 'email'] as const).map((field) => (
          <Grid key={field} gap={1}>
            <Label htmlFor={`local-${field}`}>{t(field === 'name' ? 'localName' : 'localEmail')}</Label>
            <Input
              id={`local-${field}`}
              className="h-8 text-xs"
              required
              value={value[field]}
              onChange={(e) => local.change({ [field]: e.target.value })}
            />
          </Grid>
        ))}
        <Button type="submit" size="sm" className="justify-self-start">
          {t('saveValue')}
        </Button>
      </Grid>
      {profile && (
        <Button variant="outline" size="sm" className="self-start" onClick={() => local.apply(profile)}>
          {t('useAccountIdentity', login)}
        </Button>
      )}
    </SettingsCard>
  );
}
