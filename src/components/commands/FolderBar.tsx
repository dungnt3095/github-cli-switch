import { Code, Download, Folder, SquareTerminal, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/useI18n';

export type FolderActions = {
  onOpen: (dir: string) => void;
  onVscode: (dir: string) => void;
  onShell: (dir: string) => void;
  onRemove: (dir: string) => void;
  onClone: () => void;
  onChoose: () => void;
};

export function FolderBar({ folder, actions }: { folder: string | null; actions: FolderActions }) {
  const { t } = useI18n();
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border bg-white px-2.5 py-2">
      {folder ? (
        <>
          <Folder className="size-4" />
          <span className="selectable min-w-0 flex-1 basis-52 wrap-anywhere">{folder}</span>
          <Button variant="outline" size="xs" onClick={() => actions.onOpen(folder)}>
            <Folder />
            {t('open')}
          </Button>
          <Button id="vscode" variant="outline" size="xs" onClick={() => actions.onVscode(folder)}>
            <Code />
            {t('openVscode')}
          </Button>
          <Button id="folder-terminal" variant="outline" size="xs" onClick={() => actions.onShell(folder)}>
            <SquareTerminal />
            {t('terminal')}
          </Button>
          <Button variant="outline" size="xs" onClick={actions.onClone}>
            <Download />
            {t('cloneElsewhere')}
          </Button>
          <Button
            id="remove-local"
            variant="outline"
            size="xs"
            className="text-destructive"
            onClick={() => actions.onRemove(folder)}
          >
            <Trash2 />
            {t('removeLocal')}
          </Button>
        </>
      ) : (
        <>
          <span className="flex-1">{t('notCloned')}</span>
          <Button variant="outline" size="xs" onClick={actions.onChoose}>
            <Folder />
            {t('chooseExisting')}
          </Button>
          <Button id="clone" size="xs" onClick={actions.onClone}>
            <Download />
            {t('clone')}
          </Button>
        </>
      )}
    </div>
  );
}
