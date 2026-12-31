import { cn } from 'cn';
import {
  CircleDot,
  Code2,
  GitBranch,
  GitPullRequest,
  Inbox,
  NotebookPen,
  Play,
  Settings,
  SquareTerminal,
  Tag,
} from 'lucide-react';
import { Col, PlainButton, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';
import type { Section } from './sections';

const items = [
  ['git', GitBranch, 'navGit'],
  ['notes', NotebookPen, 'navNotes'],
  ['pulls', GitPullRequest, 'navPulls'],
  ['issues', CircleDot, 'navIssues'],
  ['actions', Play, 'navActions'],
  ['releases', Tag, 'navReleases'],
  ['commands', SquareTerminal, 'tabCommands'],
  ['myPulls', Inbox, 'navMine'],
  ['snippets', Code2, 'navSnippets'],
  ['settings', Settings, 'settings'],
] as const;

type Props = { section: Section; count: number; onSection: (section: Section) => void };

/** Thanh biểu tượng bên trái. */
export function NavList({ section, count, onSection }: Props) {
  const { t } = useI18n();
  // Cài đặt repo là một tab của Git; issue của tôi nằm chung mục "Của tôi".
  const current = section === 'repo' ? 'git' : section === 'myIssues' ? 'myPulls' : section;
  return (
    <Col as="nav" gap={1} className="min-h-0 overflow-y-auto rounded-2xl bg-card p-1 shadow-sm">
      {items.map(([id, Icon, label]) => (
        <PlainButton
          key={id}
          id={`nav-${id}`}
          title={t(label)}
          aria-label={t(label)}
          aria-current={current === id ? 'page' : undefined}
          className={cn(
            'relative flex shrink-0 flex-col items-center gap-1 rounded-xl px-1 py-2 hover:bg-secondary [@media(max-height:720px)]:py-1',
            current === id && 'bg-secondary font-semibold text-primary',
            id === 'myPulls' && 'mt-2 border-t pt-3',
            id === 'settings' && 'mt-auto',
          )}
          onClick={() => onSection(id)}
        >
          <Icon className="size-5" />
          <Text as="span" size="tiny" truncate className="w-full text-center">
            {t(id === 'pulls' ? 'navPullsShort' : id === 'commands' ? 'navCommandsShort' : label)}
          </Text>
          {id === 'myPulls' && count > 0 && (
            <Text
              as="span"
              size="tiny"
              className="absolute top-2 right-1 rounded-full bg-primary px-1 text-primary-foreground"
            >
              {count}
            </Text>
          )}
        </PlainButton>
      ))}
    </Col>
  );
}
