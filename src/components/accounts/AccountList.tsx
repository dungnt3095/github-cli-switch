import { cn } from 'cn';
import { Check } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { Badge } from '@/components/ui/badge';
import { useI18n } from '@/i18n/useI18n';
import type { Account } from '@/lib/api';

type Props = { accounts: Account[]; selected: string | null; onSelect: (login: string) => void };

export function AccountList({ accounts, selected, onSelect }: Props) {
  const { t } = useI18n();
  return (
    <ul className="flex flex-col gap-1">
      {accounts.map((a) => (
        <li key={a.login}>
          <button
            onClick={() => onSelect(a.login)}
            className={cn(
              'account flex w-full items-center gap-2 rounded-lg border bg-white px-2.5 py-2 text-left hover:border-ring',
              a.login === selected && 'border-ring bg-secondary font-semibold',
            )}
          >
            <Avatar login={a.login} />
            <span className="flex-1 wrap-anywhere">{a.login}</span>
            {a.active && <Badge className="bg-emerald-100 text-emerald-800">{t('active')}</Badge>}
            {a.state !== 'success' && <Badge variant="destructive">{t('tokenError')}</Badge>}
            {a.login === selected && <Check className="size-4" />}
          </button>
        </li>
      ))}
    </ul>
  );
}
