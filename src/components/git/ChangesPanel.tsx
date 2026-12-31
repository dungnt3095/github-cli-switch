import { useStaging } from '@/hooks/useStaging';
import { Box, Heading, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';
import type { WorkTree } from '@/hooks/useWorkTree';
import type { Change, WorkStatus } from '@/lib/api';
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
  const { staged, unstaged, stage } = useStaging(work, status);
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
    <Box panel className="min-h-0 overflow-y-auto p-2">
      <Heading>
        {t('tabChanges')} ({status.files.length})
      </Heading>
      {status.files.length === 0 && (
        <Text tone="muted" className="py-2">
          {t('noChanges')}
        </Text>
      )}
      {staged.length > 0 && group(true, staged)}
      {unstaged.length > 0 && group(false, unstaged)}
    </Box>
  );
}
