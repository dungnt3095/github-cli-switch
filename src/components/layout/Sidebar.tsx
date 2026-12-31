import { cn } from 'cn';
import {
  BookMarked,
  CircleDot,
  Code2,
  GitPullRequest,
  NotebookPen,
  Play,
  Settings,
  SquareTerminal,
} from 'lucide-react';
import { Box, Col, PlainButton, Text } from '@/components/common';
import { useSidebarInfo } from '@/hooks/useSidebarInfo';
import { useI18n } from '@/i18n/useI18n';
import type { useAppController } from '@/hooks/useAppController';
import { openShell } from '@/lib/terminal/shell';
import { AccountActions } from './AccountActions';
import { AccountSwitcher } from './AccountSwitcher';
import { CliStatus } from './CliStatus';
import { fullPage, type Section } from './sections';

const items = [
  ['git', BookMarked, 'navRepos'],
  ['myPulls', GitPullRequest, 'navPulls'],
  ['myIssues', CircleDot, 'navIssues'],
  ['actions', Play, 'navActions'],
  ['notes', NotebookPen, 'navNotes'],
  ['snippets', Code2, 'navSnippets'],
  ['terminal', SquareTerminal, 'tabTerminal'],
  ['settings', Settings, 'settings'],
] as const;

export function Sidebar({ app }: { app: ReturnType<typeof useAppController> }) {
  const { t } = useI18n();
  const { accounts, state, selected, view, change, folder, fail } = app;
  const info = useSidebarInfo(selected);
  // "Repositories" sáng khi đang xem bất kỳ tab nào của repo, trừ hai mục có nút riêng.
  const current: Section =
    fullPage(view.section) || view.section === 'actions' || view.section === 'notes' ? view.section : 'git';
  return (
    <Col as="aside" gap={2} className="min-h-0 overflow-y-auto rounded-2xl bg-card p-2 shadow-sm">
      <Text size="xs" tone="muted" weight="semibold" className="px-2">
        {t('workspaceTitle')}
      </Text>
      <Col as="nav" gap={0.5}>
        {items.map(([id, Icon, label]) => {
          const count = id === 'myPulls' ? info.pulls : id === 'myIssues' ? info.issues : 0;
          return (
            <PlainButton
              key={id}
              id={`nav-${id}`}
              aria-current={current === id ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-secondary',
                current === id && 'bg-secondary font-semibold text-primary',
              )}
              onClick={() => (id === 'terminal' ? openShell(folder) : change({ section: id }))}
            >
              <Icon className="size-4 shrink-0" />
              <Text as="span" truncate className="min-w-0 flex-1">
                {t(label)}
              </Text>
              {count > 0 && (
                <Text as="span" size="tiny" className="rounded-full bg-secondary px-1.5">
                  {count}
                </Text>
              )}
            </PlainButton>
          );
        })}
      </Col>
      <Box className="border-t pt-2">
        <AccountSwitcher
          accounts={state?.accounts ?? []}
          selected={selected}
          onSelect={accounts.select}
          onLogin={app.runner.login}
        >
          {state && selected && (
            <AccountActions
              key={selected}
              login={selected}
              state={state}
              onEdit={() => app.setDialog('settings')}
              onChanged={accounts.load}
              fail={fail}
            />
          )}
        </AccountSwitcher>
      </Box>
      <Col gap={1} className="mt-auto">
        <CliStatus state={state} />
        {info.version && (
          <Text size="tiny" tone="muted" className="px-2">
            v{info.version}
          </Text>
        )}
      </Col>
    </Col>
  );
}
