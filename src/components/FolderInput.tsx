import { Folder } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';

type Props = { id: string; value: string; onChange: (v: string) => void; fail: Fail; required?: boolean };

export function FolderInput({ id, value, onChange, fail, required }: Props) {
  const { t } = useI18n();
  const pick = () =>
    api
      .pickFolder(t('chooseFolder'), value || null)
      .then((dir) => {
        if (dir) onChange(dir);
      })
      .catch(fail);
  return (
    <div className="flex gap-2">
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
    </div>
  );
}
