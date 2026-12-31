import { useCloneForm } from '@/hooks/useCloneForm';
import { Button, Grid, Input, Label } from '@/components/common';
import { Download } from 'lucide-react';
import { FolderInput } from '@/components/FolderInput';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { CloneRequest } from '@/hooks/useClone';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';

type Props = {
  request: CloneRequest;
  onClose: () => void;
  onClone: (parent: string, name: string) => void;
  fail: Fail;
};

export function CloneDialog({ request, onClose, onClone, fail }: Props) {
  const { t } = useI18n();
  const { parent, setParent, name, setName, submit } = useCloneForm(request, onClone);
  const { login, profile } = request;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="wrap-anywhere">{t('cloneTitle', request.repo)}</DialogTitle>
          <DialogDescription>
            {profile ? t('cloneNote', login, profile.name, profile.email) : t('cloneNoteNoProfile', login)}
          </DialogDescription>
        </DialogHeader>
        <Grid as="form" gap={2.5} id="clone-form" onSubmit={submit} className="min-w-0">
          <Label htmlFor="clone-parent">{t('cloneParent')}</Label>
          <FolderInput id="clone-parent" value={parent} onChange={setParent} fail={fail} required />
          <Label htmlFor="clone-name">{t('cloneName')}</Label>
          <Input
            id="clone-name"
            value={name}
            required
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button type="submit">
              <Download />
              {t('clone')}
            </Button>
          </DialogFooter>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}
