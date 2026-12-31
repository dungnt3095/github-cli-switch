import type { useAppController } from '@/hooks/useAppController';
import { AccountSwitcher } from './AccountSwitcher';

/** Danh sách tài khoản gắn sẵn với các thao tác của app. */
export function Accounts({ app }: { app: ReturnType<typeof useAppController> }) {
  const { accounts, state, selected } = app;
  return (
    <AccountSwitcher
      state={state}
      selected={selected}
      onSelect={accounts.select}
      onEdit={app.editIdentity}
      onRemove={(login) => app.remove.account(login, accounts.reload)}
      onSwitch={app.switchAccount}
      busy={app.identityBusy || app.switching}
      onLogin={app.runner.login}
    />
  );
}
