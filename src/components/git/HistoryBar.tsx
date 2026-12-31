import { Archive, ArrowDown, ArrowUp, GitBranchPlus, RefreshCw, Search, Waypoints } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { api, type SyncAction, type WorkStatus } from '@/lib/api';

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
  const [name, setName] = useState<string | null>(null);
  const dir = work.dir!;
  const change = (branch: string, create: boolean) =>
    work.act(() => api.workSwitch(dir, branch, create), t('switchedBranch', branch));
  const sync = (action: SyncAction, done: string) => work.act(() => api.workSync(dir, action, login), done);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (name && (await change(name, true))) setName(null);
  };
  const icon = (label: string, child: React.ReactNode, onClick: () => void, id?: string) => (
    <Button id={id} variant="outline" size="xs" title={label} disabled={work.busy} onClick={onClick}>
      {child}
    </Button>
  );

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
      <select
        id="branch"
        aria-label={t('branch')}
        className="h-7 max-w-48 min-w-0 rounded-md border bg-white px-1.5 font-semibold"
        value={status.branch}
        disabled={work.busy}
        onChange={(e) => change(e.target.value, false)}
      >
        {!status.branches.includes(status.branch) && <option>{status.branch}</option>}
        <optgroup label={t('localBranches')}>
          {status.branches.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </optgroup>
        {status.remoteBranches.length > 0 && (
          <optgroup label={t('remoteBranches')}>
            {status.remoteBranches.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </optgroup>
        )}
      </select>
      {icon(t('newBranch'), <GitBranchPlus />, () => setName(name === null ? '' : null), 'new-branch')}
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
        () => work.act(() => api.repoStash(dir, 'push', 0, ''), t('stashed')),
      )}
      <div className="relative min-w-32 flex-1">
        <Search className="absolute top-1.5 left-2 size-4 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={t('searchCommit')}
          className="h-7 bg-white pl-7 text-xs"
        />
      </div>
      <Button variant={graph ? 'default' : 'outline'} size="xs" aria-pressed={graph} onClick={onGraph}>
        <Waypoints />
        {t('graph')}
      </Button>
      {name !== null && (
        <form onSubmit={submit} className="flex w-full gap-2">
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
        </form>
      )}
    </div>
  );
}
