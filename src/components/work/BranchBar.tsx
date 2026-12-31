import { ArrowDown, ArrowUp, GitBranchPlus, RefreshCw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { api, type SyncAction, type WorkStatus } from '@/lib/api';

type Props = { dir: string; login: string | null; work: WorkTree; status: WorkStatus };

export function BranchBar({ dir, login, work, status }: Props) {
  const { t } = useI18n();
  const [name, setName] = useState<string | null>(null);
  const change = (branch: string, create: boolean) =>
    work.act(() => api.workSwitch(dir, branch, create), t('switchedBranch', branch));
  const sync = (action: SyncAction, done: string) => work.act(() => api.workSync(dir, action, login), done);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (name && (await change(name, true))) setName(null);
  };

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <select
          id="branch"
          aria-label={t('branch')}
          className="h-8 max-w-60 min-w-0 flex-1 rounded-md border bg-white px-2 font-semibold"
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
        <Button
          id="new-branch"
          variant="outline"
          size="sm"
          onClick={() => setName(name === null ? '' : null)}
        >
          <GitBranchPlus />
          {t('newBranch')}
        </Button>
        <Button variant="outline" size="sm" disabled={work.busy} onClick={() => sync('fetch', t('fetched'))}>
          <RefreshCw />
          {t('fetch')}
        </Button>
        <Button variant="outline" size="sm" disabled={work.busy} onClick={() => sync('pull', t('pulled'))}>
          <ArrowDown />
          {t('pull')} {status.behind || ''}
        </Button>
        <Button id="push" size="sm" disabled={work.busy} onClick={() => sync('push', t('pushed'))}>
          <ArrowUp />
          {status.upstream ? `${t('push')} ${status.ahead || ''}` : t('publishBranch')}
        </Button>
      </div>
      {name !== null && (
        <form onSubmit={submit} className="flex gap-2">
          <Input
            id="branch-name"
            required
            autoFocus
            autoComplete="off"
            placeholder={t('branchName')}
            className="h-8 bg-white"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" size="sm" disabled={work.busy}>
            {t('createBranch')}
          </Button>
        </form>
      )}
    </div>
  );
}
