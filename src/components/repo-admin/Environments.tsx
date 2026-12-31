import { Cloud, Plus, Trash2 } from 'lucide-react';
import { cn } from 'cn';
import { Button, Col, Grid, Input, PlainButton, Row, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsCard } from '@/components/settings/SettingsCard';
import type { Target } from '@/hooks/useAdminSection';
import { useEnvironments } from '@/hooks/useEnvironments';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { EnvDetail } from './EnvDetail';
import { Loading } from './Loading';

export function Environments({ to, ask, fail }: { to: Target; ask: Ask; fail: Fail }) {
  const { t } = useI18n();
  const envs = useEnvironments(to, ask, fail);
  const current = envs.current;
  return (
    <>
      <SettingsCard icon={Cloud} title={t('pageEnvironments')} note={t('environmentsNote')}>
        <Row as="form" gap={2} onSubmit={envs.create}>
          <Input
            id="new-env"
            aria-label={t('envName')}
            placeholder={t('envName')}
            className="h-8 min-w-0 flex-1 text-xs"
            value={envs.name}
            onChange={(e) => envs.setName(e.target.value)}
          />
          <Button id="env-add" type="submit" size="sm" disabled={envs.busy || !envs.name.trim()}>
            <Plus />
            {t('addEnv')}
          </Button>
        </Row>
        {!envs.ready && <Loading failed={envs.failed} onRetry={envs.reload} />}
        {envs.ready && envs.list.length === 0 && (
          <Text size="xs" tone="muted">
            {t('noEnvironments')}
          </Text>
        )}
        <Grid gap={2} className="grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]">
          {envs.list.map((env) => {
            const rules = env.protection_rules?.length ?? 0;
            return (
              <PlainButton
                key={env.name}
                id={`env-${env.name}`}
                aria-pressed={current?.name === env.name}
                className={cn(
                  'rounded-lg border bg-popover p-2 text-left hover:bg-secondary',
                  current?.name === env.name && 'border-primary bg-secondary',
                )}
                onClick={() => envs.select(env.name)}
              >
                <Col>
                  <Text size="sm" weight="semibold" truncate>
                    {env.name}
                  </Text>
                  <Text size="xs" tone="muted">
                    {rules ? t('rulesCount', rules) : t('none')}
                  </Text>
                </Col>
              </PlainButton>
            );
          })}
        </Grid>
        {current && (
          <Button id="env-delete" variant="outline" size="sm" className="self-start" onClick={envs.remove}>
            <Trash2 className="text-destructive" />
            {t('deleteEnv')}
          </Button>
        )}
      </SettingsCard>
      {current && <EnvDetail key={current.name} to={to} env={current} envs={envs} ask={ask} fail={fail} />}
    </>
  );
}
