import { Text } from '@/components/common';
import { Loading } from '@/components/repo-admin/Loading';
import { useRemote } from '@/hooks/useRemote';
import { api } from '@/lib/api';
import type { useAppController } from '@/hooks/useAppController';
import { useI18n } from '@/i18n/useI18n';
import { CloudGpgCard } from './CloudGpgCard';
import { CloudSshCard } from './CloudSshCard';
import { EmailsCard } from './EmailsCard';
import { GrantScope } from './GrantScope';
import { ProfileCard } from './ProfileCard';
import { TokenCards } from './TokenCards';
import { hasScope, type PersonalProps } from './types';

export type PersonalKind = 'profile' | 'cloudKeys' | 'tokens';
type App = ReturnType<typeof useAppController>;

function Content({ kind, app, login }: { kind: PersonalKind; app: App; login: string }) {
  const info = useRemote(login, () => api.accountInfo(login), app.fail);
  if (!info.data) return <Loading failed={info.failed} onRetry={info.reload} />;
  const props: PersonalProps = { app, login, scopes: info.data.scopes, reload: info.reload };
  if (kind === 'tokens') return <TokenCards {...props} />;
  if (kind === 'profile')
    return (
      <>
        <ProfileCard {...props} />
        <EmailsCard {...props} />
      </>
    );
  return (
    <>
      {hasScope(props.scopes, 'read:public_key') ? (
        <CloudSshCard {...props} />
      ) : (
        <GrantScope {...props} scope="read:public_key" />
      )}
      {hasScope(props.scopes, 'read:gpg_key') ? (
        <CloudGpgCard {...props} />
      ) : (
        <GrantScope {...props} scope="read:gpg_key" />
      )}
    </>
  );
}

/** Các trang của tài khoản đang chọn ở sidebar. */
export function PersonalPage({ kind, app }: { kind: PersonalKind; app: App }) {
  const { t } = useI18n();
  const login = app.selected;
  return (
    <>
      <Text size="xs" tone="muted">
        {login ? t('editingAccount', login) : t('pickAccount')}
      </Text>
      {login && <Content key={`${kind} ${login}`} kind={kind} app={app} login={login} />}
    </>
  );
}
