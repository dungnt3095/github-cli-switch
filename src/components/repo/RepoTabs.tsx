import { cn } from 'cn';
import {
  Archive,
  CircleDot,
  Cloud,
  Code,
  FileDiff,
  GitBranch,
  GitPullRequest,
  History,
  MoreHorizontal,
  NotebookPen,
  Play,
  Settings,
  SquareTerminal,
  Tag,
} from 'lucide-react';
import { PlainButton, Row, Text } from '@/components/common';
import type { GitTab } from '@/components/git/types';
import type { Section } from '@/components/layout/sections';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { View } from '@/hooks/useView';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';

const git = (tab: GitTab) => ({ section: 'git' as Section, tab });
const at = (section: Section) => ({ section });

const main = [
  ['code', Code, 'tabCode', git('code')],
  ['changes', FileDiff, 'tabChanges', git('changes')],
  ['history', History, 'tabHistory', git('history')],
  ['branches', GitBranch, 'tabBranches', git('branches')],
  ['pulls', GitPullRequest, 'navPulls', at('pulls')],
  ['issues', CircleDot, 'navIssues', at('issues')],
  ['actions', Play, 'navActions', at('actions')],
  ['repo', Settings, 'settings', at('repo')],
] as const;

const more = [
  ['stash', Archive, 'tabStash', git('stash')],
  ['tags', Tag, 'tabTags', git('tags')],
  ['remote', Cloud, 'tabRemote', git('remote')],
  ['releases', Tag, 'navReleases', at('releases')],
  ['notes', NotebookPen, 'navNotes', at('notes')],
  ['commands', SquareTerminal, 'tabCommands', at('commands')],
] as const;

type Props = { view: View; work: WorkTree; onView: (patch: Partial<View>) => void };

export function RepoTabs({ view, work, onView }: Props) {
  const { t } = useI18n();
  const current = view.section === 'git' ? view.tab : view.section;
  const badge: Record<string, number | undefined> = {
    changes: work.status?.files.length,
    stash: work.refs?.stashes.length,
  };
  const extra = more.find(([id]) => id === current);
  const look = (selected: boolean) =>
    cn(
      'flex shrink-0 items-center gap-1.5 border-b-2 border-transparent px-2 py-1.5 hover:bg-secondary',
      selected && 'border-primary font-bold text-primary',
    );
  return (
    <Row className="shrink-0 border-b">
      {/* Cửa sổ hẹp thì dãy tab cuộn ngang, nút "…" vẫn đứng yên bên phải. */}
      <Row role="tablist" gap={0.5} className="min-w-0 overflow-x-auto">
        {main.map(([id, Icon, label, patch]) => (
          <PlainButton
            key={id}
            id={`tab-${id}`}
            role="tab"
            aria-selected={current === id}
            className={look(current === id)}
            onClick={() => onView(patch)}
          >
            <Icon className="size-4 max-[1500px]:hidden" />
            {t(label)}
            {(badge[id] ?? 0) > 0 && (
              <Text as="span" size="tiny" className="rounded-full bg-secondary px-1.5">
                {badge[id]}
              </Text>
            )}
          </PlainButton>
        ))}
      </Row>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <PlainButton id="tab-more" className={look(Boolean(extra))}>
            <MoreHorizontal className="size-4" />
            {extra && t(extra[2])}
          </PlainButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {more.map(([id, Icon, label, patch]) => (
            <DropdownMenuItem key={id} id={`tab-${id}`} onSelect={() => onView(patch)}>
              <Icon />
              {t(label)}
              {(badge[id] ?? 0) > 0 && ` (${badge[id]})`}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </Row>
  );
}
