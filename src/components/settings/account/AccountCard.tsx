import { LogOut, User } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { Box, Button, Col, Grid, Row, Text } from '@/components/common';
import type { useAccountInfo } from '@/hooks/useAccountInfo';
import type { useAppController } from '@/hooks/useAppController';
import { useI18n } from '@/i18n/useI18n';

type Props = {
  app: ReturnType<typeof useAppController>;
  login: string;
  info: ReturnType<typeof useAccountInfo>;
};

export function AccountCard({ app, login, info }: Props) {
  const { t } = useI18n();
  const account = app.state?.accounts.find((a) => a.login === login);
  const profile = app.state?.profiles[login];
  const data = info.data;
  const count = (value: number | null | undefined) => (value == null ? '…' : String(value));
  const stats = [
    ['statusGithub', account?.state === 'success' ? t('connected') : t('tokenError')],
    ['statusIdentity', t(profile ? 'configured' : 'missing')],
    ['statusSsh', count(info.sshKeys)],
    ['statusGpg', count(data?.gpgKeys)],
    ['statusOrgs', data && !data.orgs ? '—' : count(data?.orgs?.length)],
  ] as const;
  return (
    <Col panel gap={2} className="col-span-full p-3">
      <Row gap={3}>
        <Avatar login={login} className="size-14 text-lg" />
        <Box className="min-w-0 flex-1">
          <Row gap={2}>
            <Text as="span" weight="semibold" className="selectable text-base" truncate>
              {login}
            </Text>
            {account?.active && (
              <Text as="span" size="tiny" className="rounded-full bg-secondary px-2 py-0.5 text-primary">
                {t('defaultBadge')}
              </Text>
            )}
          </Row>
          <Text size="xs" tone="muted" truncate className="selectable">
            {profile?.email ?? <User className="size-3" />}
          </Text>
        </Box>
        <Button
          id="account-remove"
          variant="outline"
          size="sm"
          onClick={() => app.remove.account(login, app.accounts.reload)}
        >
          <LogOut className="text-destructive" />
          {t('removeAccountConfirm')}
        </Button>
      </Row>
      <Grid gap={2} className="grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] border-t pt-2">
        {stats.map(([label, value]) => (
          <Box key={label}>
            <Text size="xs" tone="muted">
              {t(label)}
            </Text>
            <Text size="sm" weight="semibold" truncate>
              {value}
            </Text>
          </Box>
        ))}
      </Grid>
    </Col>
  );
}
