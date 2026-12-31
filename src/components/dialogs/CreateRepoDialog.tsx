import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { FolderInput } from '@/components/FolderInput';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import type { CreateRequest, NewRepo } from '@/hooks/useCreateRepo';
import { useFolderPreview } from '@/hooks/useFolderPreview';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { FolderSummary } from './FolderSummary';
import { RepoOptions } from './RepoOptions';

type Props = { request: CreateRequest; onClose: () => void; onCreate: (repo: NewRepo) => void; fail: Fail };

const folderName = (dir: string) => dir.split(/[\\/]/).filter(Boolean).pop() ?? '';

export function CreateRepoDialog({ request, onClose, onCreate, fail }: Props) {
  const { t } = useI18n();
  const [repo, setRepo] = useState<NewRepo>({
    mode: 'new',
    name: '',
    description: '',
    isPublic: false,
    readme: true,
    clone: true,
    folder: request.parent,
  });
  const [accepted, setAccepted] = useState(false);
  const change = (patch: Partial<NewRepo>) => setRepo((current) => ({ ...current, ...patch }));
  const fromFolder = repo.mode === 'folder';
  const result = useFolderPreview(fromFolder ? repo.folder : '');
  const preview = result?.preview;
  const ready =
    !fromFolder ||
    (preview &&
      !preview.hasRemote &&
      (preview.hasCommits || request.profile) &&
      (!preview.sensitive.length || accepted));

  // Chọn thư mục thì gợi ý tên repo theo tên thư mục.
  const chooseSource = (folder: string) => {
    setAccepted(false);
    change({ folder, name: folderName(folder).replace(/[^A-Za-z0-9_.-]+/g, '-') });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (ready) onCreate(repo);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('createTitle')}</DialogTitle>
          <DialogDescription>{t('createNote', request.login)}</DialogDescription>
        </DialogHeader>
        <form id="create-form" onSubmit={submit} className="grid min-w-0 gap-2.5">
          <div className="grid grid-cols-2 gap-2">
            {(['new', 'folder'] as const).map((mode) => (
              <Button
                key={mode}
                id={`mode-${mode}`}
                type="button"
                aria-pressed={repo.mode === mode}
                variant={repo.mode === mode ? 'default' : 'outline'}
                onClick={() => change({ mode, folder: mode === 'new' ? request.parent : '' })}
              >
                {t(mode === 'new' ? 'modeNew' : 'modeFolder')}
              </Button>
            ))}
          </div>
          {fromFolder && (
            <>
              <Label htmlFor="repo-source">{t('sourceFolder')}</Label>
              <FolderInput
                id="repo-source"
                value={repo.folder}
                onChange={chooseSource}
                fail={fail}
                required
              />
              {repo.folder && (
                <FolderSummary
                  result={result}
                  accepted={accepted}
                  profile={request.profile}
                  onAccept={setAccepted}
                />
              )}
            </>
          )}
          <RepoOptions repo={repo} change={change} fail={fail} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={!ready}>
              <Plus />
              {t('create')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
