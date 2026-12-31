import { FileCog, Settings2 } from 'lucide-react';
import { Button } from '@/components/common';
import { useGitConfig } from '@/hooks/useGitConfig';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { api, type State } from '@/lib/api';
import { ConfigRow } from './ConfigRow';
import { IdentityCard } from './IdentityCard';
import { SettingsCard } from './SettingsCard';

type Props = {
  state: State | null;
  onUse: (login: string) => void;
  busy: boolean;
  onEdit: (login: string) => void;
  onLogin: () => void;
  fail: Fail;
};

export function GitSettings({ state, fail, ...identity }: Props) {
  const { t } = useI18n();
  const config = useGitConfig(`${state?.git.name}\n${state?.git.email}`, fail);
  return (
    <>
      {state && <IdentityCard state={state} {...identity} />}
      <SettingsCard
        icon={Settings2}
        title={t('gitConfigTitle')}
        note={t('gitConfigNote')}
        action={
          <Button variant="outline" size="sm" onClick={() => api.openGitconfig().catch(fail)}>
            <FileCog />
            {t('openGitconfig')}
          </Button>
        }
      >
        {config.entries?.map((entry) => (
          <ConfigRow key={`${entry.key}=${entry.value}`} entry={entry} onSave={config.save} />
        ))}
      </SettingsCard>
    </>
  );
}
