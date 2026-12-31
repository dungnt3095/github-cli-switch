import type { Ask, GitTab } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api, type WorkStatus } from '@/lib/api';
import { pushWork } from '@/lib/confirmPush';
import { prefs } from '@/lib/prefs';
import { useBranchActions } from './useBranchActions';
import { useNewBranch } from './useNewBranch';
import type { WorkTree } from './useWorkTree';

type Options = {
  work: WorkTree;
  status: WorkStatus;
  login: string | null;
  ask: Ask;
  onTab: (tab: GitTab) => void;
};

/** Các nút trên thanh thao tác Git. */
export function useRepoActions({ work, status, login, ask, onTab }: Options) {
  const { t } = useI18n();
  const { change, sync, stashAll } = useBranchActions(work, login);
  const branch = useNewBranch((name) => change(name, true));

  const syncAll = async () => {
    if (!login) return;
    const pull = () =>
      api.workSync(work.dir!, work.fullName!, prefs.get().pullRebase ? 'rebase' : 'pull', login);
    await pushWork(work, login, t('pushed'), status.upstream ? pull : undefined);
  };
  const merge = (name: string) => {
    // Nhánh chỉ có trên GitHub thì gộp từ origin.
    const source = status.branches.includes(name) ? name : `origin/${name}`;
    ask({
      title: t('mergeTitle', source, status.branch),
      text: t('mergeText'),
      confirm: t('mergeConfirm'),
      tone: 'primary',
      action: () => work.act(() => api.workMerge(work.dir!, source), t('merged', source)),
    });
  };
  const focusCommit = () => {
    // Ô commit đang không hiện (tab khác, hoặc cửa sổ thấp) thì sang tab Thay đổi.
    if (!document.getElementById('commit-message')?.offsetParent) onTab('changes');
    setTimeout(() => document.getElementById('commit-message')?.focus());
  };

  return { branch, sync, stashAll, syncAll, merge, focusCommit };
}
