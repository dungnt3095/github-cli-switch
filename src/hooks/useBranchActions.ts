import { useI18n } from '@/i18n/useI18n';
import { api, type SyncAction } from '@/lib/api';
import type { WorkTree } from './useWorkTree';

/** Chuyển / tạo branch, đồng bộ với remote và cất thay đổi. */
export function useBranchActions(work: WorkTree, login: string | null = null) {
  const { t } = useI18n();
  const change = (branch: string, create = false) =>
    work.act(() => api.workSwitch(work.dir!, branch, create), t('switchedBranch', branch));
  const sync = (action: SyncAction, done: string) =>
    work.act(() => api.workSync(work.dir!, work.fullName!, action, login), done);
  const stashAll = () => work.act(() => api.repoStash(work.dir!, 'push', 0, ''), t('stashed'));
  return { change, sync, stashAll };
}
