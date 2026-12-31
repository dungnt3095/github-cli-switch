import { Plus, UserRound } from 'lucide-react';
import { Button, Grid, Heading, Box, Row, Text } from '@/components/common';
import type { useAppController } from '@/hooks/useAppController';
import { useAccountInfo } from '@/hooks/useAccountInfo';
import { useI18n } from '@/i18n/useI18n';
import { AccountCard } from './AccountCard';
import { AuthCard } from './AuthCard';
import { IdentityForm } from './IdentityForm';
import { KeysCard } from './KeysCard';
import { OrgsCard } from './OrgsCard';
import { ReposCard } from './ReposCard';
import { RulesCard } from './RulesCard';

type Props = { app: ReturnType<typeof useAppController>; onSsh: () => void };

function Details({ app, login, onSsh }: Props & { login: string }) {
  const info = useAccountInfo(login, app.fail);
  const state = app.state!;
  return (
    <Grid gap={2} className="grid-cols-[repeat(auto-fit,minmax(21rem,1fr))] items-start">
      <AccountCard app={app} login={login} info={info} />
      <IdentityForm key={login} login={login} state={state} onChanged={app.accounts.load} fail={app.fail} />
      <AuthCard app={app} login={login} info={info} />
      <KeysCard info={info} onSsh={onSsh} />
      <OrgsCard info={info} fail={app.fail} />
      <ReposCard app={app} />
      <RulesCard state={state} login={login} fail={app.fail} />
    </Grid>
  );
}

export function AccountPage({ app, onSsh }: Props) {
  const { t } = useI18n();
  const login = app.selected;
  return (
    <>
      <Row gap={2} className="shrink-0">
        <UserRound className="size-6 text-primary" />
        <Box className="min-w-0 flex-1">
          <Heading>{t('accountsTitle')}</Heading>
          <Text size="xs" tone="muted">
            {t('accountsNote')}
          </Text>
        </Box>
        <Button size="sm" onClick={app.runner.login}>
          <Plus />
          {t('addAccount')}
        </Button>
      </Row>
      {login && app.state ? (
        <Details key={login} app={app} login={login} onSsh={onSsh} />
      ) : (
        <Text size="xs" tone="muted">
          {t('pickAccount')}
        </Text>
      )}
    </>
  );
}
