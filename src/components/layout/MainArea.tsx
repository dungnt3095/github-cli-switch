import { Col, Grid, Splitter } from '@/components/common';
import { RepoView } from '@/components/repo/RepoView';
import { ReposPane } from '@/components/repos/ReposPane';
import { SettingsView } from '@/components/settings/SettingsView';
import { WorkspacePage } from '@/components/workspace/WorkspacePage';
import type { useAppController } from '@/hooks/useAppController';
import { useMyCount } from '@/hooks/useMyCount';
import { useSplit } from '@/hooks/useSplit';
import { fullPage } from './sections';
import { Accounts } from './Accounts';
import { CliStatus } from './CliStatus';
import { NavList } from './NavList';
import { SidebarBranches } from './SidebarBranches';

export function MainArea({ app }: { app: ReturnType<typeof useAppController> }) {
  const { accounts, selected, repo, folder, work, view, change, profile, fail } = app;
  const { actions, create, runner } = app;
  const mine = useMyCount(selected);
  // Vị trí tính từ mép trái của lưới, gồm cả thanh biểu tượng và khoảng cách.
  const split = useSplit({ id: 'sidebar', initial: 312, min: 270, max: 500, unit: 'px' });

  return (
    <Grid
      as="main"
      gap={2}
      style={{ gridTemplateColumns: `64px ${split.size - 80}px 0 minmax(0,1fr)` }}
      className="min-h-0 flex-1 grid-rows-[minmax(0,1fr)] p-2"
    >
      <NavList
        section={view.section}
        count={mine.count}
        onSection={(section) => {
          if (section === 'myPulls') mine.reload();
          change({ section });
        }}
      />
      {view.section === 'settings' ? (
        <SettingsView app={app} />
      ) : fullPage(view.section) ? (
        <WorkspacePage app={app} mine={mine} />
      ) : (
        <>
          <Col as="aside" gap={2} className="min-h-0 rounded-2xl bg-card p-2 shadow-sm">
            <Accounts app={app} />
            <ReposPane
              key={`repos-${selected}`}
              repos={accounts.repos}
              selected={repo?.fullName ?? null}
              onSelect={accounts.setRepo}
              onCreate={() => selected && create.open(selected, profile)}
            />
            <SidebarBranches key={`branches-${folder}`} work={work} view={view} onView={change} />
            <CliStatus state={app.state} folder={folder} />
          </Col>
          <Splitter {...split.handle} className="-ml-2 h-full" />
          <Col as="section" gap={2} className="min-h-0 min-w-0 rounded-2xl bg-card p-3 shadow-sm">
            {!app.switching && (
              <RepoView
                key={repo?.fullName}
                repo={repo}
                folder={folder}
                work={work}
                view={view}
                onView={change}
                login={selected}
                profile={profile}
                otherAccount={app.otherAccount}
                actions={actions}
                onRun={(command) => runner.prepare(command, selected, folder)}
                onCopy={app.copy}
                onPatch={accounts.patch}
                onGone={accounts.reload}
                ask={app.remove.ask}
                fail={fail}
              />
            )}
          </Col>
        </>
      )}
    </Grid>
  );
}
