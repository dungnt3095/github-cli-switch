import { Download } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  const [parent, setParent] = useState(request.parent);
  const [name, setName] = useState(request.repo.split('/')[1]);
  const { login, profile } = request;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onClone(parent, name);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="wrap-anywhere">{t('cloneTitle', request.repo)}</DialogTitle>
          <DialogDescription>
            {profile ? t('cloneNote', login, profile.name, profile.email) : t('cloneNoteNoProfile', login)}
          </DialogDescription>
        </DialogHeader>
        <form id="clone-form" onSubmit={submit} className="grid min-w-0 gap-2.5">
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
        </form>
      </DialogContent>
    </Dialog>
  );
}
