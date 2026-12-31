import { useState } from 'react';
import { Col, Flex } from '@/components/common';
import { Accounts } from '@/components/layout/Accounts';
import type { useAppController } from '@/hooks/useAppController';
import { AboutSettings } from './AboutSettings';
import { AccountPage } from './account/AccountPage';
import { RulesCard } from './account/RulesCard';
import { DefaultSettings } from './DefaultSettings';
import { GitSettings } from './GitSettings';
import { LookSettings } from './LookSettings';
import { PersonalPage } from './personal/PersonalPage';
import { SettingsNav, type SettingsPage } from './SettingsNav';
import { SshSettings } from './SshSettings';

export function SettingsView({ app }: { app: ReturnType<typeof useAppController> }) {
  const [page, setPage] = useState<SettingsPage>('accounts');
  const { state, selected, fail } = app;

  const content = () => {
    if (page === 'accounts') return <AccountPage app={app} onSsh={() => setPage('ssh')} />;
    if (page === 'profile' || page === 'tokens' || page === 'cloudKeys')
      return <PersonalPage kind={page} app={app} />;
    if (page === 'rules') return state && <RulesCard state={state} login={selected ?? ''} fail={fail} />;
    if (page === 'ssh') return <SshSettings ask={app.remove.ask} onCopy={app.copy} fail={fail} />;
    if (page === 'defaults') return <DefaultSettings />;
    if (page === 'look') return <LookSettings />;
    if (page === 'about') return <AboutSettings fail={fail} />;
    return (
      <GitSettings
        state={state}
        onUse={app.switchIdentity}
        busy={app.identityBusy || app.switching}
        onEdit={app.editIdentity}
        onLogin={app.runner.login}
        fail={fail}
      />
    );
  };

  return (
    <Flex gap={2} className="col-span-3 min-h-0 min-w-0">
      <SettingsNav
        page={page}
        onPage={setPage}
        onRepo={app.repo ? () => app.change({ section: 'repo' }) : undefined}
      >
        <Accounts app={app} />
      </SettingsNav>
      <Col gap={2} className="min-h-0 min-w-0 flex-1 overflow-y-auto rounded-2xl bg-card p-3 shadow-sm">
        {content()}
      </Col>
    </Flex>
  );
}
