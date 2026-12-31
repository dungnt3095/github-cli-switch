import { useFolderPicker } from '@/hooks/useFolderPicker';
import { Button, Flex, Input } from '@/components/common';
import { Folder } from 'lucide-react';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';

type Props = { id: string; value: string; onChange: (v: string) => void; fail: Fail; required?: boolean };

export function FolderInput({ id, value, onChange, fail, required }: Props) {
  const { t } = useI18n();
  const pick = useFolderPicker(value, onChange, fail);
  return (
    <Flex gap={2}>
      <Input
        id={id}
        value={value}
        required={required}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
      />
      <Button type="button" variant="outline" onClick={pick}>
        <Folder />
        {t('choose')}
      </Button>
    </Flex>
  );
}
