import { useState } from 'react';
import { Button, Row } from '@/components/common';
import type { Ask } from '@/components/git/types';
import type { Target } from '@/hooks/useAdminSection';
import type { useEnvironments } from '@/hooks/useEnvironments';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { Environment } from '@/lib/api';
import { EnvHistory } from './EnvHistory';
import { EnvOverview } from './EnvOverview';
import { EnvRules } from './EnvRules';
import { ValuesCard } from './ValuesCard';

const tabs = [
  ['overview', 'envOverview'],
  ['values', 'pageSecrets'],
  ['rules', 'envRulesTab'],
  ['history', 'envHistory'],
] as const;

type Props = {
  to: Target;
  env: Environment;
  envs: ReturnType<typeof useEnvironments>;
  ask: Ask;
  fail: Fail;
};

export function EnvDetail({ to, env, envs, ask, fail }: Props) {
  const { t } = useI18n();
  const [tab, setTab] = useState<(typeof tabs)[number][0]>('overview');
  return (
    <>
      <Row gap={1} wrap>
        {tabs.map(([id, label]) => (
          <Button
            key={id}
            id={`env-tab-${id}`}
            variant={tab === id ? 'default' : 'outline'}
            size="sm"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
          >
            {t(label)}
          </Button>
        ))}
      </Row>
      {tab === 'overview' && <EnvOverview env={env} />}
      {tab === 'values' && <ValuesCard {...to} env={env.name} ask={ask} fail={fail} />}
      {tab === 'rules' && <EnvRules to={to} env={env} envs={envs} fail={fail} />}
      {tab === 'history' && <EnvHistory to={to} env={env.name} fail={fail} />}
    </>
  );
}
