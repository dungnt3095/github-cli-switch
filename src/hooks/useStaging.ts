import { api, type Change, type WorkStatus } from '@/lib/api';
import type { WorkTree } from './useWorkTree';

/** Chia file theo đã / chưa staged và đổi trạng thái của chúng. */
export function useStaging(work: WorkTree, status: WorkStatus) {
  const staged = status.files.filter((f) => f.index !== '.');
  const unstaged = status.files.filter((f) => f.work !== '.');
  // Đổi tên thì bỏ staged phải kèm cả tên cũ.
  const stage = (files: Change[], value: boolean) =>
    work.act(() =>
      api.workStage(
        work.dir!,
        files.flatMap((f) => (f.from && !value ? [f.path, f.from] : [f.path])),
        value,
      ),
    );
  return { staged, unstaged, stage };
}
