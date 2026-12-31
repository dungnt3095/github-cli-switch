import { cn } from 'cn';
import { Archive, Cloud, Code, FileDiff, GitBranch, History, Settings, Tag } from 'lucide-react';
import { PlainButton, Row, Text } from '@/components/common';
import type { GitTab } from '@/components/git/types';
import type { View } from '@/hooks/useView';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';

const git = (tab: GitTab) => ({ section: 'git' as const, tab });

const tabs = [
  ['code', Code, 'tabCode', git('code')],
  ['changes', FileDiff, 'tabChanges', git('changes')],
  ['history', History, 'tabHistory', git('history')],
  ['branches', GitBranch, 'tabBranches', git('branches')],
  ['stash', Archive, 'tabStash', git('stash')],
  ['tags', Tag, 'tabTags', git('tags')],
  ['remote', Cloud, 'tabRemote', git('remote')],
  ['repo', Settings, 'settings', { section: 'repo' as const }],
] as const;

type Props = { view: View; work: WorkTree; onView: (patch: Partial<View>) => void };

export function RepoTabs({ view, work, onView }: Props) {
  const { t } = useI18n();
  const current = view.section === 'git' ? view.tab : view.section;
  const badge: Record<string, number | undefined> = {
    changes: work.status?.files.length,
    stash: work.refs?.stashes.length,
  };
  return (
    <Row role="tablist" gap={0.5} className="shrink-0 overflow-x-auto border-b">
      {tabs.map(([id, Icon, label, patch]) => (
        <PlainButton
          key={id}
          id={`tab-${id}`}
          role="tab"
          aria-selected={current === id}
          className={cn(
            'flex shrink-0 items-center gap-1.5 border-b-2 border-transparent px-2.5 py-1.5 hover:bg-secondary',
            current === id && 'border-primary font-bold text-primary',
          )}
          onClick={() => onView(patch)}
        >
          <Icon className="size-4 max-[1300px]:hidden" />
          {t(label)}
          {(badge[id] ?? 0) > 0 && (
            <Text as="span" size="tiny" className="rounded-full bg-secondary px-1.5">
              {badge[id]}
            </Text>
          )}
        </PlainButton>
      ))}
    </Row>
  );
}
