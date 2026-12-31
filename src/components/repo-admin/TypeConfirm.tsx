import { useState, type FormEvent } from 'react';
import { Button, Input, Label, Grid } from '@/components/common';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useI18n } from '@/i18n/useI18n';

type Props = {
  title: string;
  text: string;
  expect: string;
  confirm: string;
  onClose: () => void;
  onConfirm: (typed: string) => void;
};

/** Xác nhận bằng cách gõ lại tên, cho việc không hoàn tác được. */
export function TypeConfirm({ title, text, expect, confirm, onClose, onConfirm }: Props) {
  const { t } = useI18n();
  const [typed, setTyped] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (typed === expect) onConfirm(typed);
  };
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="wrap-anywhere text-destructive">{title}</DialogTitle>
          <DialogDescription>{text}</DialogDescription>
        </DialogHeader>
        <Grid as="form" gap={2} onSubmit={submit}>
          <Label htmlFor="type-confirm" className="selectable wrap-anywhere">
            {t('typeToConfirm', expect)}
          </Label>
          <Input
            id="type-confirm"
            autoComplete="off"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
          <Button id="type-confirm-do" type="submit" variant="destructive" disabled={typed !== expect}>
            {confirm}
          </Button>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}
