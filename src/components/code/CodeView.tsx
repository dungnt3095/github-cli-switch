import { SplitPane, Text } from '@/components/common';
import { useCodeFiles } from '@/hooks/useCodeFiles';
import { useStored } from '@/hooks/useStored';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import { FileTree } from './FileTree';
import { FileViewer } from './FileViewer';

type Props = { dir: string; onCopy: (text: string) => void };

/** Tab Code: cây file bên trái, nội dung bên phải. */
export function CodeView({ dir, onCopy }: Props) {
  const { t } = useI18n();
  const files = useCodeFiles(dir);
  const [selected, setSelected] = useStored<string | null>(`codeFile:${dir}`, null);

  if (!files?.value)
    return (
      <Text size="xs" tone={files?.error ? 'danger' : 'muted'} className="selectable p-3">
        {files?.error ? errorText(t, files.error) : t('loading')}
      </Text>
    );
  // File đã xoá hoặc thuộc nhánh khác thì coi như chưa chọn.
  const current = selected && files.value.includes(selected) ? selected : null;
  return (
    <SplitPane id="code" initial={28}>
      <FileTree files={files.value} selected={current} onSelect={setSelected} />
      <FileViewer key={current ?? ''} dir={dir} path={current} onCopy={onCopy} />
    </SplitPane>
  );
}
