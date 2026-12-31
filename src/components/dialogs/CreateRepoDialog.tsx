import { Button, Grid, Label } from '@/components/common';
import { Plus } from 'lucide-react';
import { FolderInput } from '@/components/FolderInput';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { CreateRequest, NewRepo } from '@/hooks/useCreateRepo';
import { useCreateForm } from '@/hooks/useCreateForm';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { FolderSummary } from './FolderSummary';
import { RepoOptions } from './RepoOptions';

type Props = { request: CreateRequest; onClose: () => void; onCreate: (repo: NewRepo) => void; fail: Fail };

export function CreateRepoDialog({ request, onClose, onCreate, fail }: Props) {
  const { t } = useI18n();
  const form = useCreateForm(request, onCreate);
  const { repo, fromFolder, result, accepted, ready } = form;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('createTitle')}</DialogTitle>
          <DialogDescription>{t('createNote', request.login)}</DialogDescription>
        </DialogHeader>
        <Grid as="form" gap={2.5} id="create-form" onSubmit={form.submit} className="min-w-0">
          <Grid cols={2} gap={2}>
            {(['new', 'folder'] as const).map((mode) => (
              <Button
                key={mode}
                id={`mode-${mode}`}
                type="button"
                aria-pressed={repo.mode === mode}
                variant={repo.mode === mode ? 'default' : 'outline'}
                onClick={() => form.chooseMode(mode)}
              >
                {t(mode === 'new' ? 'modeNew' : 'modeFolder')}
              </Button>
            ))}
          </Grid>
          {fromFolder && (
            <>
              <Label htmlFor="repo-source">{t('sourceFolder')}</Label>
              <FolderInput
                id="repo-source"
                value={repo.folder}
                onChange={form.chooseSource}
                fail={fail}
                required
              />
              {repo.folder && (
                <FolderSummary
                  result={result}
                  accepted={accepted}
                  profile={request.profile}
                  onAccept={form.setAccepted}
                />
              )}
            </>
          )}
          <RepoOptions repo={repo} change={form.change} fail={fail} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={!ready}>
              <Plus />
              {t('create')}
            </Button>
          </DialogFooter>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}
