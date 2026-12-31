import { GitBranch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { NameForm } from './NameForm';
import { RowList } from './RowList';

export function BranchesView({ work }: { work: WorkTree }) {
  const { t } = useI18n();
  const { status, dir, busy } = work;
  if (!status || !dir) return null;
  const open = (name: string, create: boolean) =>
    work.act(() => api.workSwitch(dir, name, create), t('switchedBranch', name));
  const row = (name: string, note: string) => ({
    id: `${note}:${name}`,
    title: name,
    note,
    actions:
      name === status.branch ? (
        <span className="text-xs font-bold text-primary">{t('current')}</span>
      ) : (
        <Button variant="outline" size="xs" disabled={busy} onClick={() => open(name, false)}>
          {t('switchTo')}
        </Button>
      ),
  });
  return (
    <>
      <NameForm
        placeholder={t('branchName')}
        label={t('createBranch')}
        onSubmit={(name) => open(name, true)}
      />
      <RowList
        icon={GitBranch}
        empty={t('noCommits')}
        rows={[
          ...status.branches.map((b) => row(b, t('localBranches'))),
          ...status.remoteBranches.map((b) => row(b, t('remoteBranches'))),
        ]}
      />
    </>
  );
}
