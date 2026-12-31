import { useI18n } from '@/i18n/useI18n';
import { api, type SyncAction } from '@/lib/api';
import { pushWork } from '@/lib/confirmPush';
import { prefs } from '@/lib/prefs';
import type { WorkTree } from './useWorkTree';

/** Chuyển / tạo branch, đồng bộ với remote và cất thay đổi. */
export function useBranchActions(work: WorkTree, login: string | null = null) {
  const { t } = useI18n();
  /** Cất thay đổi trước khi sang nhánh khác (nếu bật); chuyển không được thì lấy ra lại. */
  const switchTo = async (branch: string) => {
    const dir = work.dir!;
    const stash = prefs.get().stashOnSwitch && Boolean(work.status?.files.length);
    if (stash) await api.repoStash(dir, 'push', 0, '');
    try {
      await api.workSwitch(dir, branch, false);
    } catch (error) {
      if (stash) await api.repoStash(dir, 'pop', 0, '');
      throw error;
    }
  };
  // Tạo nhánh mới thì luôn mang theo việc đang làm dở.
  const change = (branch: string, create = false) =>
    work.act(
      () => (create ? api.workSwitch(work.dir!, branch, true) : switchTo(branch)),
      t('switchedBranch', branch),
    );
  const sync = async (action: SyncAction, done: string) => {
    if (!login) return false;
    if (action === 'push') return pushWork(work, login, done);
    return work.act(() => api.workSync(work.dir!, work.fullName!, action, login), done);
  };
  const stashAll = () => work.act(() => api.repoStash(work.dir!, 'push', 0, ''), t('stashed'));
  return { change, sync, stashAll };
}
