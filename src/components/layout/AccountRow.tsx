import { cn } from 'cn';
import { ArrowLeftRight, Check, LogOut, Pencil } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { PlainButton, Text } from '@/components/common';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { useI18n } from '@/i18n/useI18n';
import type { Account, State } from '@/lib/api';

export type AccountHandlers = {
  onSelect: (login: string) => void;
  onEdit: (login: string) => void;
  onRemove: (login: string) => void;
  onSwitch: (login: string) => void;
  busy: boolean;
};

type Props = AccountHandlers & { account: Account; state: State; selected: boolean };

/** Bấm để xem repo của tài khoản; chuột phải để chuyển, sửa hoặc gỡ. */
export function AccountRow({ account, state, selected, onSelect, onEdit, onRemove, onSwitch, busy }: Props) {
  const { t } = useI18n();
  const { login, active } = account;
  const profile = state.profiles[login];
  const needsSwitch =
    !active || (profile && (profile.name !== state.git.name || profile.email !== state.git.email));
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <PlainButton
          id={`account-${login}`}
          className={cn(
            'account flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left',
            // Tô đậm theo tài khoản đang xem; dấu tích bên phải mới là tài khoản đã switch.
            selected ? 'bg-primary font-semibold text-primary-foreground' : 'hover:bg-secondary',
          )}
          aria-pressed={selected}
          title={`${login}\n${t('accountHint')}`}
          onClick={() => onSelect(login)}
        >
          <Avatar login={login} className="size-6" />
          <Text as="span" size="sm" truncate className="min-w-0 flex-1">
            {login}
          </Text>
          {account.state !== 'success' && (
            <Text as="span" size="tiny" tone={selected ? undefined : 'danger'}>
              {t('tokenError')}
            </Text>
          )}
          {active && <Check className="size-4 shrink-0" aria-label={t('active')} />}
        </PlainButton>
      </ContextMenuTrigger>
      <ContextMenuContent>
        {needsSwitch && (
          <ContextMenuItem id="switch" disabled={busy} onSelect={() => onSwitch(login)}>
            <ArrowLeftRight />
            {t('switchAccount')}
          </ContextMenuItem>
        )}
        <ContextMenuItem id="edit-profile" onSelect={() => onEdit(login)}>
          <Pencil />
          {t('editProfile')}
        </ContextMenuItem>
        <ContextMenuItem
          id="remove-account"
          disabled={busy}
          className="text-destructive"
          onSelect={() => onRemove(login)}
        >
          <LogOut />
          {t('removeAccountConfirm')}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
