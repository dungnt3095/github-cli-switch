import { cn } from 'cn';
import { Archive, Cloud, GitBranch, History, Tag } from 'lucide-react';
import type { WorkTree } from '@/hooks/useWorkTree';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import type { Profile } from '@/lib/api';
import { BranchesView } from './BranchesView';
import { HistoryView } from './HistoryView';
import { RemoteView } from './RemoteView';
import { StashView } from './StashView';
import { TagsView } from './TagsView';
import type { Ask, Selection } from './types';

const tabs = [
  ['history', History, 'tabHistory'],
  ['branches', GitBranch, 'tabBranches'],
  ['stash', Archive, 'tabStash'],
  ['tags', Tag, 'tabTags'],
  ['remote', Cloud, 'tabRemote'],
] as const;

export type GitTab = (typeof tabs)[number][0];

type Props = {
  work: WorkTree;
  tab: GitTab;
  onTab: (tab: GitTab) => void;
  login: string | null;
  profile?: Profile;
  revision: string;
  onRevision: (revision: string) => void;
  selection: Selection | null;
  onSelect: (selection: Selection) => void;
  onCopy: (text: string) => void;
  ask: Ask;
};

export function GitView({ tab, onTab, ask, ...props }: Props) {
  const { t } = useI18n();
  const { work, onCopy } = props;
  return (
    <>
      <div role="tablist" className="flex shrink-0 gap-1 overflow-x-auto border-b pb-1.5">
        {tabs.map(([id, Icon, label]) => (
          <button
            key={id}
            id={`tab-${id}`}
            role="tab"
            aria-selected={tab === id}
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-1 hover:bg-secondary',
              tab === id && 'bg-primary text-white hover:bg-primary',
            )}
            onClick={() => onTab(id)}
          >
            <Icon className="size-4" />
            {t(label)}
          </button>
        ))}
      </div>
      {work.error ? (
        <p className="selectable text-destructive">{errorText(t, work.error)}</p>
      ) : tab === 'history' ? (
        <HistoryView {...props} onStashTab={() => onTab('stash')} />
      ) : tab === 'branches' ? (
        <BranchesView work={work} />
      ) : tab === 'stash' ? (
        <StashView work={work} ask={ask} />
      ) : tab === 'tags' ? (
        <TagsView work={work} ask={ask} />
      ) : (
        <RemoteView work={work} onCopy={onCopy} />
      )}
    </>
  );
}
