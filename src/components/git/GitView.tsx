import { cn } from 'cn';
import {
  Archive,
  Cloud,
  Code,
  FileDiff,
  GitBranch,
  History,
  NotebookPen,
  SquareTerminal,
  Tag,
} from 'lucide-react';
import { PlainButton, Row, Text } from '@/components/common';
import { CodeView } from '@/components/code/CodeView';
import { NotesView } from '@/components/notes/NotesView';
import type { Fail } from '@/hooks/useNotify';
import type { WorkTree } from '@/hooks/useWorkTree';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import type { Profile } from '@/lib/api';
import { openShell } from '@/lib/terminal/shell';
import { ActionBar } from './ActionBar';
import { BranchesView } from './BranchesView';
import { ChangesView } from './ChangesView';
import { HistoryView } from './HistoryView';
import { RemoteView } from './RemoteView';
import { StashView } from './StashView';
import { TagsView } from './TagsView';
import type { Ask, GitTab, Selection } from './types';

const tabs = [
  ['code', Code, 'tabCode'],
  ['changes', FileDiff, 'tabChanges'],
  ['history', History, 'tabHistory'],
  ['terminal', SquareTerminal, 'tabTerminal'],
  ['notes', NotebookPen, 'navNotes'],
  ['branches', GitBranch, 'tabBranches'],
  ['stash', Archive, 'tabStash'],
  ['tags', Tag, 'tabTags'],
  ['remote', Cloud, 'tabRemote'],
] as const;

type Props = {
  work: WorkTree;
  repo: string;
  tab: GitTab;
  onTab: (tab: GitTab) => void;
  login: string | null;
  profile?: Profile;
  revision: string;
  onRevision: (revision: string) => void;
  selection: Selection | null;
  onSelect: (selection: Selection | null) => void;
  onCopy: (text: string) => void;
  ask: Ask;
  fail: Fail;
};

export function GitView(props: Props) {
  const { t } = useI18n();
  const { work, tab, onTab, ask, login } = props;
  const { status, dir } = work;
  const badge = { changes: status?.files.length, stash: work.refs?.stashes.length } as Record<string, number>;

  const content = () => {
    if (tab === 'notes') return <NotesView repo={props.repo} folder={dir} ask={ask} fail={props.fail} />;
    if (tab === 'code' && dir) return <CodeView dir={dir} onCopy={props.onCopy} />;
    if (work.error) {
      return (
        <Text tone="danger" className="selectable">
          {errorText(t, work.error)}
        </Text>
      );
    }
    if (tab === 'branches') return <BranchesView work={work} />;
    if (tab === 'stash') return <StashView work={work} ask={ask} />;
    if (tab === 'tags') return <TagsView work={work} ask={ask} />;
    if (tab === 'remote') return <RemoteView work={work} onCopy={props.onCopy} />;
    if (tab === 'changes' && status) return <ChangesView {...props} status={status} />;
    return <HistoryView {...props} />;
  };

  return (
    <>
      {status && <ActionBar work={work} status={status} login={login} ask={ask} onTab={onTab} />}
      <Row role="tablist" gap={1} className="shrink-0 overflow-x-auto border-b">
        {tabs.map(([id, Icon, label]) => (
          <PlainButton
            key={id}
            id={`tab-${id}`}
            role="tab"
            aria-selected={tab === id}
            className={cn(
              'flex shrink-0 items-center gap-1.5 border-b-2 border-transparent px-3 py-1.5 hover:bg-secondary',
              tab === id && 'border-primary font-bold text-primary',
            )}
            // Terminal vẫn là khung ở đáy như cũ, tab này mở một terminal tại thư mục repo.
            onClick={() => (id === 'terminal' ? dir && openShell(dir) : onTab(id))}
          >
            <Icon className="size-4 max-[1150px]:hidden" />
            {t(label)}
            {badge[id] > 0 && (
              <Text as="span" size="tiny" className="rounded-full bg-secondary px-1.5">
                {badge[id]}
              </Text>
            )}
          </PlainButton>
        ))}
      </Row>
      {content()}
    </>
  );
}
