import { cn } from 'cn';
import { CircleDot, GitBranch, GitPullRequest, NotebookPen, Play, SquareTerminal, Tag } from 'lucide-react';
import { Col, PlainButton, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';

export type Section = 'git' | 'notes' | 'pulls' | 'issues' | 'actions' | 'releases' | 'commands';

const items = [
  ['git', GitBranch, 'navGit'],
  ['notes', NotebookPen, 'navNotes'],
  ['pulls', GitPullRequest, 'navPulls'],
  ['issues', CircleDot, 'navIssues'],
  ['actions', Play, 'navActions'],
  ['releases', Tag, 'navReleases'],
  ['commands', SquareTerminal, 'tabCommands'],
] as const;

/** Thanh biểu tượng bên trái. */
export function NavList({ section, onSection }: { section: Section; onSection: (s: Section) => void }) {
  const { t } = useI18n();
  return (
    <Col as="nav" gap={1} className="min-h-0 overflow-y-auto rounded-2xl bg-card p-1 shadow-sm">
      {items.map(([id, Icon, label]) => (
        <PlainButton
          key={id}
          id={`nav-${id}`}
          title={t(label)}
          aria-current={section === id ? 'page' : undefined}
          className={cn(
            'flex shrink-0 flex-col items-center gap-1 rounded-xl px-1 py-2 hover:bg-secondary',
            section === id && 'bg-secondary font-semibold text-primary',
          )}
          onClick={() => onSection(id)}
        >
          <Icon className="size-5" />
          <Text as="span" size="tiny" truncate className="w-full text-center">
            {t(label)}
          </Text>
        </PlainButton>
      ))}
    </Col>
  );
}
