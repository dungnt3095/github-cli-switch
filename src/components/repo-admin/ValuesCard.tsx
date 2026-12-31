import { Braces } from 'lucide-react';
import type { Ask } from '@/components/git/types';
import { SettingsCard } from '@/components/settings/SettingsCard';
import { useActionsConfig } from '@/hooks/useActionsConfig';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { ValueForm } from './ValueForm';
import { ValueList } from './ValueList';

type Props = { repo: string; login: string; env?: string; ask: Ask; fail: Fail };

export function ValuesCard({ repo, login, env = '', ask, fail }: Props) {
  const { t } = useI18n();
  const config = useActionsConfig(repo, login, env, ask, fail);
  return (
    <SettingsCard icon={Braces} title={t('valuesTitle')} note={t('valuesNote')}>
      <ValueList config={config} secret />
      <ValueList config={config} />
      <ValueForm config={config} />
    </SettingsCard>
  );
}
