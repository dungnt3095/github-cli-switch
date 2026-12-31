import { useRunForm } from '@/hooks/useRunForm';
import { Button, Grid, Input, Label, Text } from '@/components/common';
import { Play } from 'lucide-react';
import { FolderInput } from '@/components/FolderInput';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Fail } from '@/hooks/useNotify';
import type { RunRequest } from '@/hooks/useRunner';
import { useI18n } from '@/i18n/useI18n';

type Props = {
  request: RunRequest;
  onClose: () => void;
  onRun: (argv: string[], cwd: string) => void;
  fail: Fail;
};

export function RunDialog({ request, onClose, onRun, fail }: Props) {
  const { t } = useI18n();
  const { fields, values, setValue, cwd, setCwd, argv, submit } = useRunForm(request, onRun);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className={request.danger ? 'text-destructive' : ''}>
            {t(request.danger ? 'dangerTitle' : 'runTitle')}
          </DialogTitle>
          <DialogDescription>{request.desc}</DialogDescription>
        </DialogHeader>
        <Grid as="form" gap={2.5} id="run-form" onSubmit={submit} className="min-w-0">
          {fields.map((p, i) => (
            <Grid gap={1} key={p}>
              <Label htmlFor={`arg-${i}`}>{p.slice(1, -1)}</Label>
              <Input
                id={`arg-${i}`}
                required
                autoComplete="off"
                value={values[p] ?? ''}
                onChange={(e) => setValue(p, e.target.value)}
              />
            </Grid>
          ))}
          <Label htmlFor="run-cwd">{t('runIn')}</Label>
          <FolderInput id="run-cwd" value={cwd} onChange={setCwd} fail={fail} />
          <Text size="xs" className="rounded-lg bg-secondary p-2">
            {request.login ? t('runAs', request.login) : t('runAsActive')}
          </Text>
          <Text as="code" className="rounded-lg bg-[#16122f] px-3 py-2 wrap-anywhere text-[#e9e6ff]">
            {argv.join(' ')}
          </Text>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant={request.danger ? 'destructive' : 'default'}>
              <Play />
              {t('run')}
            </Button>
          </DialogFooter>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}
