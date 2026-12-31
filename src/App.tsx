import { useAppController } from '@/hooks/useAppController';
import { Col } from '@/components/common';
import { MainArea } from '@/components/layout/MainArea';
import { Dialogs } from '@/components/dialogs/Dialogs';
import { PushConfirm } from '@/components/dialogs/PushConfirm';
import { SearchPalette } from '@/components/layout/SearchPalette';
import { SettingsDialog } from '@/components/layout/SettingsDialog';
import { TitleBar } from '@/components/layout/TitleBar';
import { TerminalPanel } from '@/components/terminal/TerminalPanel';
import { Toaster } from '@/components/ui/sonner';

export function App() {
  const app = useAppController();
  const { accounts, state, selected, work, change, fail, copy } = app;
  const { clone, create, dialog, remove, runner, setDialog } = app;

  return (
    <Col className="h-full">
      <TitleBar
        onSearch={() => setDialog('search')}
        onSettings={() => change({ section: 'settings' })}
        onReload={() => accounts.reload().then(work.reload)}
        fail={fail}
      />
      <MainArea app={app} />
      {dialog === 'search' && (
        <SearchPalette
          repos={accounts.repos.list}
          work={work}
          onRepo={accounts.setRepo}
          onView={change}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'settings' && (
        <SettingsDialog
          login={selected}
          state={state}
          onClose={() => setDialog(null)}
          onChanged={accounts.load}
          onCopy={copy}
          onRemove={(login) => remove.account(login, accounts.reload)}
          fail={fail}
        />
      )}
      <Dialogs runner={runner} clone={clone} remove={remove} create={create} fail={fail} />
      <PushConfirm />
      <TerminalPanel fail={fail} />
      <Toaster position="bottom-right" />
    </Col>
  );
}
