import { cn } from 'cn';
import { Check, ChevronRight, Plus, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/useI18n';
import type { Account } from '@/lib/api';

type Props = {
  accounts: Account[];
  selected: string | null;
  onSelect: (login: string) => void;
  onLogin: () => void;
  /** Nút chuyển / sửa, nằm ngay dưới danh sách. */
  children?: ReactNode;
};

export function AccountSwitcher({ accounts, selected, onSelect, onLogin, children }: Props) {
  const { t } = useI18n();
  return (
    <section className="shrink-0">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 font-bold">
          <User className="size-4" />
          {t('accountsShort')}
        </h2>
        <Button id="add-account" size="xs" title={t('addAccount')} onClick={onLogin}>
          <Plus />
          {t('add')}
        </Button>
      </div>
      <ul className="flex max-h-32 flex-col gap-1 overflow-y-auto">
        {accounts.map((a) => (
          <li key={a.login}>
            <button
              className={cn(
                'account flex w-full items-center gap-2 rounded-lg border bg-white px-2 py-1 text-left',
                a.login === selected && 'border-ring bg-secondary font-semibold',
              )}
              title={a.active ? t('active') : undefined}
              onClick={() => onSelect(a.login)}
            >
              <Avatar login={a.login} className="size-5 text-[10px]" />
              <span className="min-w-0 flex-1 truncate">{a.login}</span>
              {a.active && <span className="size-2 rounded-full bg-emerald-500" />}
              {a.state !== 'success' && (
                <span className="text-[10px] text-destructive">{t('tokenError')}</span>
              )}
              {a.login === selected ? <Check className="size-4" /> : <ChevronRight className="size-4" />}
            </button>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
