import { Archive, ArrowUp, Cloud, GitBranchPlus, GitMerge, Plus, RefreshCw } from 'lucide-react';
import { Box, Button, Input, Row, Text } from '@/components/common';
import { useRepoActions } from '@/hooks/useRepoActions';
import { useI18n } from '@/i18n/useI18n';
import { BranchPicker } from './BranchPicker';
import { PullButton } from './PullButton';

type Props = Parameters<typeof useRepoActions>[0];

export function ActionBar(props: Props) {
  const { t } = useI18n();
  const { work, status } = props;
  const actions = useRepoActions(props);
  const { name, setName, toggle, submit } = actions.branch;
  const busy = work.busy;

  return (
    <Box className="shrink-0">
      <Row wrap gap={1.5}>
        <Button
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => actions.sync('fetch', t('fetched'))}
        >
          <RefreshCw />
          {t('fetch')}
        </Button>
        <PullButton behind={status.behind} busy={busy} onSync={actions.sync} />
        <Button
          id="push"
          variant="outline"
          size="sm"
          disabled={busy || !work.canPush || status.head === '(initial)'}
          onClick={() => actions.sync('push', t('pushed'))}
        >
          <ArrowUp />
          {status.upstream ? `${t('push')} ${status.ahead || ''}` : t('publishBranch')}
        </Button>
        <Button id="focus-commit" size="sm" onClick={actions.focusCommit}>
          <Plus />
          {t('commitAction')}
        </Button>
        <Button id="new-branch" variant="outline" size="sm" disabled={busy} onClick={toggle}>
          <GitBranchPlus />
          {t('branchAction')}
        </Button>
        <BranchPicker
          id="merge"
          status={status}
          disabled={busy}
          onSwitch={actions.merge}
          label={
            <>
              <GitMerge />
              {t('merge')}
            </>
          }
        />
        <Button variant="outline" size="sm" disabled={busy} title={t('stashAll')} onClick={actions.stashAll}>
          <Archive />
          {t('tabStash')}
        </Button>
        <Row justify="end" gap={1.5} className="ml-auto">
          {status.upstream && (
            <Row as="span" gap={1} className="rounded-md bg-secondary px-2 py-1 text-xs">
              <Cloud className="size-3.5" />
              <Text as="span">origin</Text>
              <Text as="span" tone="muted">
                ↑{status.ahead} ↓{status.behind}
              </Text>
            </Row>
          )}
          <Button
            id="sync"
            size="sm"
            disabled={busy || !work.canPush || status.head === '(initial)'}
            onClick={actions.syncAll}
          >
            <RefreshCw />
            {t('syncAll')}
          </Button>
        </Row>
      </Row>
      {!work.canPush && (
        <Text size="xs" tone="muted">
          {t(status.branch === '(detached)' ? 'errPushChanged' : 'errNoPush')}
        </Text>
      )}
      {name !== null && (
        <Row as="form" onSubmit={submit} gap={2} className="mt-1.5">
          <Input
            id="branch-name"
            required
            autoFocus
            autoComplete="off"
            placeholder={t('branchName')}
            className="h-8 bg-popover"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" size="sm" disabled={busy}>
            {t('createBranch')}
          </Button>
        </Row>
      )}
    </Box>
  );
}
