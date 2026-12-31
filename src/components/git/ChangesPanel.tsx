import { useI18n } from '@/i18n/useI18n';
import type { WorkTree } from '@/hooks/useWorkTree';
import { api, type Change, type WorkStatus } from '@/lib/api';
import { ChangeGroup } from './ChangeGroup';
import type { Selection } from './types';

type Props = {
  work: WorkTree;
  status: WorkStatus;
  selection: Selection | null;
  onSelect: (selection: Selection) => void;
};

export function ChangesPanel({ work, status, selection, onSelect }: Props) {
  const { t } = useI18n();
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
  const group = (isStaged: boolean, files: Change[]) => (
    <ChangeGroup
      title={t(isStaged ? 'stagedFiles' : 'unstagedFiles', files.length)}
      staged={isStaged}
      files={files}
      busy={work.busy}
      selected={selection?.type === 'work' && selection.staged === isStaged ? selection.file.path : null}
      onSelect={(file) => onSelect({ type: 'work', file, staged: isStaged })}
      onToggle={(list) => stage(list, !isStaged)}
    />
  );
  return (
    <div className="min-h-0 overflow-y-auto rounded-lg border bg-white p-2">
      <h3 className="font-bold">
        {t('tabChanges')} ({status.files.length})
      </h3>
      {status.files.length === 0 && <p className="py-2 text-muted-foreground">{t('noChanges')}</p>}
      {staged.length > 0 && group(true, staged)}
      {unstaged.length > 0 && group(false, unstaged)}
    </div>
  );
}
