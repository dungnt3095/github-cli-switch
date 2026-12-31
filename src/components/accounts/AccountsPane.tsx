import { Play, Plus, SquareTerminal, User } from 'lucide-react';
import { Card, CardTitle } from '@/components/common';
import { Button } from '@/components/ui/button';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';
import { AccountList } from './AccountList';
import { ProfileForm } from './ProfileForm';

type Props = {
  state: State | null;
  selected: string | null;
  onSelect: (login: string) => void;
  onChanged: () => Promise<unknown>;
  onLogin: () => void;
  onCopy: (text: string) => void;
  onRemove: (login: string) => void;
  fail: Fail;
};

export function AccountsPane({ state, selected, onSelect, onLogin, ...form }: Props) {
  const { t } = useI18n();
  return (
    <Card className="gap-2.5 overflow-y-auto [&>*]:shrink-0">
      <div className="flex items-center justify-between gap-2">
        <CardTitle icon={User}>{t('accounts')}</CardTitle>
        <Button id="add-account" size="xs" onClick={onLogin}>
          <Plus />
          {t('addAccount')}
        </Button>
      </div>
      <AccountList accounts={state?.accounts ?? []} selected={selected} onSelect={onSelect} />
      {state && selected && <ProfileForm key={selected} login={selected} state={state} {...form} />}
      <div className="border-t pt-2.5">
        <CardTitle icon={SquareTerminal}>{t('quickTitle')}</CardTitle>
        <p className="my-1.5 text-xs text-muted-foreground">{t('quickText')}</p>
        <Button variant="outline" className="w-full justify-between font-mono font-normal" onClick={onLogin}>
          gh auth login --web
          <Play />
        </Button>
      </div>
    </Card>
  );
}
