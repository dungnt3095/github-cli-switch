import { Grid, PlainButton } from '@/components/common';
import { cn } from 'cn';
import { CircleDot, GitBranch, GitPullRequest, Play, SquareTerminal, Tag } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';

export type Section = 'git' | 'pulls' | 'issues' | 'actions' | 'releases' | 'commands';

const items = [
  ['git', GitBranch, 'navGit'],
  ['pulls', GitPullRequest, 'navPulls'],
  ['issues', CircleDot, 'navIssues'],
  ['actions', Play, 'navActions'],
  ['releases', Tag, 'navReleases'],
  ['commands', SquareTerminal, 'tabCommands'],
] as const;

export function NavList({ section, onSection }: { section: Section; onSection: (s: Section) => void }) {
  const { t } = useI18n();
  return (
    <Grid as="nav" cols={1} gap={0.5} className="shrink-0 border-t pt-1.5">
      {items.map(([id, Icon, label]) => (
        <PlainButton
          key={id}
          id={`nav-${id}`}
          aria-current={section === id ? 'page' : undefined}
          className={cn(
            'flex items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-secondary',
            section === id && 'bg-secondary font-semibold text-primary',
          )}
          onClick={() => onSection(id)}
        >
          <Icon className="size-4" />
          {t(label)}
        </PlainButton>
      ))}
    </Grid>
  );
}
