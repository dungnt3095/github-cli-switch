import { SquareTerminal } from 'lucide-react';
import { openShell } from '@/lib/terminal/shell';
import { Box, Button, Row, Text } from '@/components/common';
import { cn } from 'cn';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';

/** Tình trạng gh và git config chung. */
export function CliStatus({ state, folder }: { state: State | null; folder: string | null }) {
  const { t } = useI18n();
  const active = state?.accounts.find((a) => a.active)?.login;
  const profile = active ? state?.profiles[active] : undefined;
  const mismatch = profile && (profile.name !== state?.git.name || profile.email !== state?.git.email);
  return (
    <Box
      title={state ? `git: ${state.git.name} <${state.git.email}>` : undefined}
      className="shrink-0 rounded-lg bg-secondary px-2 py-1.5 text-xs"
    >
      <Row gap={1.5}>
        <Text as="b">GitHub CLI</Text>
        <Text as="span" className={cn('size-2 rounded-full', active ? 'bg-emerald-500' : 'bg-gray-400')} />
        <Text as="span" truncate>
          {t(state ? (active ? 'connected' : 'notLoggedIn') : 'loading')}
        </Text>
        <Button
          id="nav-terminal"
          size="icon-xs"
          variant="ghost"
          className="ml-auto shrink-0"
          title={t(folder ? 'tabTerminal' : 'newTerminal')}
          aria-label={t('tabTerminal')}
          onClick={() => openShell(folder)}
        >
          <SquareTerminal />
        </Button>
      </Row>
      {mismatch && <Text tone="warning">{t('mismatch')}</Text>}
    </Box>
  );
}
