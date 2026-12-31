import { Download, Folder } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/useI18n';
import type { FolderActions } from './actions';

export function NotCloned({ actions }: { actions: FolderActions }) {
  const { t } = useI18n();
  return (
    <div className="m-auto grid justify-items-center gap-3 text-center">
      <Download className="size-10 text-primary" />
      <p>{t('notCloned')}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button id="clone" onClick={actions.onClone}>
          <Download />
          {t('clone')}
        </Button>
        <Button variant="outline" onClick={actions.onChoose}>
          <Folder />
          {t('chooseExisting')}
        </Button>
      </div>
    </div>
  );
}
