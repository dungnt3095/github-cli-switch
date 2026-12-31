import { useBranchActions } from '@/hooks/useBranchActions';
import { useNewBranch } from '@/hooks/useNewBranch';
import { Box, Button, Flex, Input, Row } from '@/components/common';
import { Archive, ArrowDown, ArrowUp, GitBranchPlus, RefreshCw, Search, Waypoints } from 'lucide-react';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import type { WorkStatus } from '@/lib/api';
import { BranchPicker } from './BranchPicker';

type Props = {
  work: WorkTree;
  status: WorkStatus;
  login: string | null;
  query: string;
  onQuery: (query: string) => void;
  graph: boolean;
  onGraph: () => void;
};

export function HistoryBar({ work, status, login, query, onQuery, graph, onGraph }: Props) {
  const { t } = useI18n();
  const { change, sync, stashAll } = useBranchActions(work, login);
  const { name, setName, toggle, submit } = useNewBranch((branch) => change(branch, true));
  const icon = (label: string, child: React.ReactNode, onClick: () => void, id?: string) => (
    <Button id={id} variant="outline" size="xs" title={label} disabled={work.busy} onClick={onClick}>
      {child}
    </Button>
  );

  return (
    <Row wrap gap={1.5} className="shrink-0">
      <BranchPicker status={status} disabled={work.busy} onSwitch={(b) => change(b)} />
      {icon(t('newBranch'), <GitBranchPlus />, toggle, 'new-branch')}
      {icon(t('fetch'), <RefreshCw />, () => sync('fetch', t('fetched')))}
      {icon(
        t('pull'),
        <>
          <ArrowDown />
          {t('pull')} {status.behind || ''}
        </>,
        () => sync('pull', t('pulled')),
      )}
      {icon(
        t('push'),
        <>
          <ArrowUp />
          {status.upstream ? `${t('push')} ${status.ahead || ''}` : t('publishBranch')}
        </>,
        () => sync('push', t('pushed')),
        'push',
      )}
      {icon(
        t('stashAll'),
        <>
          <Archive />
          {t('tabStash')}
        </>,
        stashAll,
      )}
      <Box className="relative min-w-32 flex-1">
        <Search className="absolute top-1.5 left-2 size-4 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={t('searchCommit')}
          className="h-7 bg-white pl-7 text-xs"
        />
      </Box>
      <Button variant={graph ? 'default' : 'outline'} size="xs" aria-pressed={graph} onClick={onGraph}>
        <Waypoints />
        {t('graph')}
      </Button>
      {name !== null && (
        <Flex as="form" gap={2} onSubmit={submit} className="w-full">
          <Input
            id="branch-name"
            required
            autoFocus
            autoComplete="off"
            placeholder={t('branchName')}
            className="h-7 bg-white"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" size="xs" disabled={work.busy}>
            {t('createBranch')}
          </Button>
        </Flex>
      )}
    </Row>
  );
}
