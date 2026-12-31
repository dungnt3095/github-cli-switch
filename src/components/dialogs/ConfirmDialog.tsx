import { Box, Button } from '@/components/common';
import { Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Confirm } from '@/hooks/useRemove';
import { useI18n } from '@/i18n/useI18n';

type Props = { request: Confirm; onClose: () => void; onConfirm: () => void };

export function ConfirmDialog({ request, onClose, onConfirm }: Props) {
  const { t } = useI18n();
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="wrap-anywhere text-destructive">{request.title}</DialogTitle>
          <DialogDescription className="selectable wrap-anywhere">{request.text}</DialogDescription>
        </DialogHeader>
        {request.warnings.length > 0 && (
          <Box as="ul" className="rounded-lg bg-amber-100 p-2 text-xs text-amber-900">
            {request.warnings.map((warning) => (
              <Box as="li" key={warning}>
                {warning}
              </Box>
            ))}
          </Box>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button id="confirm" variant="destructive" onClick={onConfirm}>
            <Trash2 />
            {request.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
