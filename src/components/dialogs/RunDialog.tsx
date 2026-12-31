import { Play } from 'lucide-react';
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
import type { Fail } from '@/hooks/useNotify';
import type { RunRequest } from '@/hooks/useRunner';
import { useI18n } from '@/i18n/useI18n';
import { placeholders, toArgv } from '@/lib/template.js';

type Props = {
  request: RunRequest;
  onClose: () => void;
  onRun: (argv: string[], cwd: string) => void;
  fail: Fail;
};

export function RunDialog({ request, onClose, onRun, fail }: Props) {
  const { t } = useI18n();
  const [values, setValues] = useState<Record<string, string>>({});
  const [cwd, setCwd] = useState(request.cwd);
  const argv = toArgv(request.cmd, Object.fromEntries(Object.entries(values).filter(([, v]) => v)));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onRun(argv, cwd);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className={request.danger ? 'text-destructive' : ''}>
            {t(request.danger ? 'dangerTitle' : 'runTitle')}
          </DialogTitle>
          <DialogDescription>{request.desc}</DialogDescription>
        </DialogHeader>
        <form id="run-form" onSubmit={submit} className="grid min-w-0 gap-2.5">
          {placeholders(request.cmd).map((p, i) => (
            <div key={p} className="grid gap-1">
              <Label htmlFor={`arg-${i}`}>{p.slice(1, -1)}</Label>
              <Input
                id={`arg-${i}`}
                required
                autoComplete="off"
                value={values[p] ?? ''}
                onChange={(e) => setValues({ ...values, [p]: e.target.value })}
              />
            </div>
          ))}
          <Label htmlFor="run-cwd">{t('runIn')}</Label>
          <FolderInput id="run-cwd" value={cwd} onChange={setCwd} fail={fail} />
          <p className="rounded-lg bg-secondary p-2 text-xs">
            {request.login ? t('runAs', request.login) : t('runAsActive')}
          </p>
          <code className="rounded-lg bg-[#16122f] px-3 py-2 wrap-anywhere text-[#e9e6ff]">
            {argv.join(' ')}
          </code>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant={request.danger ? 'destructive' : 'default'}>
              <Play />
              {t('run')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
