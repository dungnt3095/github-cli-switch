import { ArrowDown, ChevronDown } from 'lucide-react';
import { Button, Row } from '@/components/common';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { usePrefs } from '@/hooks/usePrefs';
import { useI18n } from '@/i18n/useI18n';
import type { SyncAction } from '@/lib/api';

type Props = { behind: number; busy: boolean; onSync: (action: SyncAction, done: string) => void };

/** Pull, kèm lựa chọn rebase. */
export function PullButton({ behind, busy, onSync }: Props) {
  const { t } = useI18n();
  const { pullRebase } = usePrefs();
  const [main, other]: SyncAction[] = pullRebase ? ['rebase', 'pull'] : ['pull', 'rebase'];
  return (
    <Row gap={0.5}>
      <Button variant="outline" size="sm" disabled={busy} onClick={() => onSync(main, t('pulled'))}>
        <ArrowDown />
        {t('pull')} {behind || ''}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon-sm" disabled={busy} aria-label={t('pullOptions')}>
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => onSync(other, t('pulled'))}>
            {t(other === 'rebase' ? 'pullRebase' : 'pullFastForward')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Row>
  );
}
