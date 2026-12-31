import { Col, Grid, Splitter } from '@/components/common';
import { RepoView } from '@/components/repo/RepoView';
import { ReposPane } from '@/components/repos/ReposPane';
import { SettingsView } from '@/components/settings/SettingsView';
import { WorkspacePage } from '@/components/workspace/WorkspacePage';
import type { useAppController } from '@/hooks/useAppController';
import { useSplit } from '@/hooks/useSplit';
import { fullPage } from './sections';
import { Sidebar } from './Sidebar';
import { SidebarBranches } from './SidebarBranches';

export function MainArea({ app }: { app: ReturnType<typeof useAppController> }) {
  const { accounts, selected, repo, folder, work, view, change, profile, fail } = app;
  const { actions, create, runner } = app;
  // Vị trí tính từ mép trái của lưới, gồm cả sidebar và khoảng cách.
  const split = useSplit({ id: 'repos', initial: 420, min: 400, max: 640, unit: 'px' });

  return (
    <Grid
      as="main"
      gap={2}
      style={{ gridTemplateColumns: `184px ${split.size - 200}px 0 minmax(0,1fr)` }}
      className="min-h-0 flex-1 grid-rows-[minmax(0,1fr)] p-2"
    >
      <Sidebar app={app} />
      {view.section === 'settings' ? (
        <SettingsView app={app} />
      ) : fullPage(view.section) ? (
        <WorkspacePage app={app} />
      ) : (
        <>
          <Col as="aside" gap={2} className="min-h-0 rounded-2xl bg-card p-2 shadow-sm">
            <ReposPane
              key={`repos-${selected}`}
              repos={accounts.repos}
              selected={repo?.fullName ?? null}
              onSelect={accounts.setRepo}
              onCreate={() => selected && create.open(selected, profile)}
            />
            <SidebarBranches key={`branches-${folder}`} work={work} view={view} onView={change} />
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
