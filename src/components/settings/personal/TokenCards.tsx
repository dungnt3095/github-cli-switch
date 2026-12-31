import { Copy, ExternalLink, KeyRound, ListChecks } from 'lucide-react';
import { Button, Row, Text } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { granted, type PersonalProps } from './types';

const known = [
  ['repo', 'scopeRepo'],
  ['workflow', 'scopeWorkflow'],
  ['read:org', 'scopeOrg'],
  ['gist', 'scopeGist'],
  ['user:email', 'scopeEmail'],
  ['user', 'scopeUser'],
  ['read:public_key', 'scopeReadSsh'],
  ['write:public_key', 'scopeWriteSsh'],
  ['admin:public_key', 'scopeSsh'],
  ['read:gpg_key', 'scopeReadGpg'],
  ['write:gpg_key', 'scopeWriteGpg'],
  ['admin:gpg_key', 'scopeGpg'],
  ['delete_repo', 'scopeDelete'],
] as const;

const links = [
  ['newClassic', 'https://github.com/settings/tokens/new'],
  ['newFine', 'https://github.com/settings/personal-access-tokens/new'],
  ['manageTokens', 'https://github.com/settings/tokens'],
] as const;

export function TokenCards({ app, login, scopes, reload }: PersonalProps) {
  const { t } = useI18n();
  const active = app.state?.accounts.find((a) => a.active)?.login === login;
  const grant = (scope: string) =>
    app.runner.prepare(
      { cmd: `gh auth refresh -h github.com -s ${scope}`, desc: t('grantDesc', scope), danger: false },
      login,
      null,
    );
  const copy = () =>
    app.remove.ask({
      title: t('copyTokenTitle', login),
      text: t('copyTokenText'),
      confirm: t('copyTokenDo'),
      tone: 'primary',
      action: () => api.copyToken(login),
    });
  return (
    <>
      <SettingsCard
        icon={ListChecks}
        title={t('scopesTitle')}
        note={active ? t('scopesNote') : t('scopeSwitch', login)}
        action={
          <Button variant="outline" size="sm" onClick={reload}>
            {t('reload')}
          </Button>
        }
      >
        {known.map(([scope, label]) => (
          <SettingsRow key={scope} title={scope} note={t(label)}>
            {granted(scopes, scope) ? (
              <Text as="span" size="xs" className="text-emerald-600">
                {t('granted')}
              </Text>
            ) : (
              <Button
                id={`grant-${scope}`}
                variant="outline"
                size="sm"
                disabled={!active}
                onClick={() => grant(scope)}
              >
                {t('grantScope')}
              </Button>
            )}
          </SettingsRow>
        ))}
      </SettingsCard>
      <SettingsCard icon={KeyRound} title={t('tokenTitle')} note={t('tokenNote')}>
        <Button id="copy-token" variant="outline" size="sm" className="self-start" onClick={copy}>
          <Copy />
          {t('copyTokenDo')}
        </Button>
        <Row gap={2} wrap className="border-t pt-2">
          {links.map(([label, url]) => (
            <Button key={label} variant="outline" size="sm" onClick={() => api.open(url).catch(app.fail)}>
              <ExternalLink />
              {t(label)}
            </Button>
          ))}
        </Row>
      </SettingsCard>
    </>
  );
}
