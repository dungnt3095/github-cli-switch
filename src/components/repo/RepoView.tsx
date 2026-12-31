import { NotesView } from '@/components/notes/NotesView';
import { Box, Text } from '@/components/common';
import { CommandList } from '@/components/commands/CommandList';
import { EmptyState } from '@/components/commands/EmptyState';
import { GhList } from '@/components/gh/GhList';
import { GitView } from '@/components/git/GitView';
import { RepoAdmin } from '@/components/repo-admin/RepoAdmin';
import type { Ask } from '@/components/git/types';
import type { Command } from '@/hooks/useRunner';
import type { View } from '@/hooks/useView';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { api, type Profile, type Repo } from '@/lib/api';
import type { FolderActions } from './actions';
import { NotCloned } from './NotCloned';
import { RepoHeader } from './RepoHeader';
import { RepoTabs } from './RepoTabs';

type Props = {
  repo: Repo | null;
  folder: string | null;
  work: WorkTree;
  view: View;
  onView: (patch: Partial<View>) => void;
  login: string | null;
  profile?: Profile;
  otherAccount: [string, string] | null;
  actions: FolderActions;
  onRun: (command: Command) => void;
  onCopy: (text: string) => void;
  onPatch: (repo: Repo) => void;
  onGone: () => void;
  ask: Ask;
  fail: (error: unknown) => void;
};

export function RepoView({ repo, folder, work, view, onView, login, ...props }: Props) {
  const { t } = useI18n();
  const { section } = view;
  if (!repo) return <EmptyState />;

  const content = () => {
    if (section === 'notes')
      return (
        <NotesView
          key={repo.fullName}
          repo={repo.fullName}
          folder={folder}
          ask={props.ask}
          fail={props.fail}
        />
      );
    if (section === 'commands') {
      return (
        <Box className="min-h-0 flex-1 overflow-y-auto">
          {props.otherAccount && (
            <Text
              size="xs"
              className="mb-2 rounded-lg bg-amber-100 p-2 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"
            >
              {t('otherAccount', ...props.otherAccount)}
            </Text>
          )}
          <CommandList repo={repo.fullName} onRun={props.onRun} />
        </Box>
      );
    }
    if (section === 'repo')
      return (
        login && (
          <RepoAdmin
            key={login}
            repo={repo}
            login={login}
            folder={folder}
            profile={props.profile}
            active={!props.otherAccount}
            onPatch={props.onPatch}
            onGone={props.onGone}
            onRun={props.onRun}
            ask={props.ask}
            fail={props.fail}
          />
        )
      );
    if (section === 'pulls' || section === 'issues' || section === 'actions' || section === 'releases')
      return login && <GhList key={section} kind={section} repo={repo.fullName} login={login} />;
    if (!folder) return <NotCloned actions={props.actions} />;
    return (
      <GitView
        key={folder}
        work={work}
        repo={repo.fullName}
        fail={props.fail}
        tab={view.tab}
        onTab={(tab) => onView({ tab })}
        login={login}
        profile={props.profile}
        revision={view.revision}
        onRevision={(revision) => onView({ revision })}
        selection={view.selection}
        onSelect={(selection) => onView({ selection })}
        onCopy={props.onCopy}
        ask={props.ask}
      />
    );
  };

  return (
    <>
      <RepoHeader
        repo={repo}
        folder={folder}
        work={work}
        actions={props.actions}
        onWeb={() => api.open(repo.url).catch(props.fail)}
      />
      {(section === 'git' || section === 'repo') && <RepoTabs view={view} work={work} onView={onView} />}
      {content()}
    </>
  );
}
