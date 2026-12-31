import { Button, Row, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';
import type { PersonalProps } from './types';

/** gh chỉ cấp thêm quyền được cho tài khoản đang active. */
export function GrantScope({
  app,
  login,
  reload,
  scope,
  reason = 'needsScope',
}: PersonalProps & { scope: string; reason?: 'needsScope' | 'grantKeyAdd' | 'grantKeyDelete' }) {
  const { t } = useI18n();
  const active = app.state?.accounts.find((a) => a.active)?.login === login;
  const grant = () =>
    app.runner.prepare(
      { cmd: `gh auth refresh -h github.com -s ${scope}`, desc: t('grantDesc', scope), danger: false },
      login,
      null,
    );
  return (
    <Row
      gap={2}
      wrap
      className="rounded-lg bg-amber-100 p-2 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"
    >
      <Text size="xs" className="min-w-0 flex-1">
        {active ? t(reason, scope) : t('scopeSwitch', login)}
      </Text>
      {active && (
        <Button id={`grant-${scope}`} variant="outline" size="sm" onClick={grant}>
          {t('grantScope')}
        </Button>
      )}
      <Button variant="ghost" size="sm" onClick={reload}>
        {t('reload')}
      </Button>
    </Row>
  );
}
