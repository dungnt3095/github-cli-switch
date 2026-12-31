import { useBranchActions } from '@/hooks/useBranchActions';
import { Button, Text } from '@/components/common';
import { GitBranch } from 'lucide-react';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { NameForm } from './NameForm';
import { RowList } from './RowList';

export function BranchesView({ work }: { work: WorkTree }) {
  const { t } = useI18n();
  const { status, dir, busy } = work;
  const { change } = useBranchActions(work);
  if (!status || !dir) return null;
  const row = (name: string, note: string) => ({
    id: `${note}:${name}`,
    title: name,
    note,
    actions:
      name === status.branch ? (
        <Text as="span" size="xs" tone="primary" weight="bold">
          {t('current')}
        </Text>
      ) : (
        <Button variant="outline" size="xs" disabled={busy} onClick={() => change(name)}>
          {t('switchTo')}
        </Button>
      ),
  });
  return (
    <>
      <NameForm
        placeholder={t('branchName')}
        label={t('createBranch')}
        onSubmit={(name) => change(name, true)}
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
