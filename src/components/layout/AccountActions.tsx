import { ArrowLeftRight, Pencil } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { api, type State } from '@/lib/api';

type Props = {
  login: string;
  state: State;
  onEdit: () => void;
  onChanged: () => Promise<unknown>;
  fail: Fail;
};

/** Nút chuyển sang tài khoản đang chọn, và mở phần sửa user.name / email. */
export function AccountActions({ login, state, onEdit, onChanged, fail }: Props) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const profile = state.profiles[login];
  const active = state.accounts.find((a) => a.active)?.login === login;
  const applied = profile && profile.name === state.git.name && profile.email === state.git.email;
  const needsSwitch = !active || (profile && !applied);

  const swap = async () => {
    // Chưa lưu user.name/email thì phải xem và lưu trước.
    if (!profile) return onEdit();
    setBusy(true);
    try {
      await api.switch(login, profile);
      toast.success(t('switched', login));
    } catch (error) {
      fail(error);
    }
    await onChanged();
    setBusy(false);
  };

  return (
    <div className="mt-1.5 flex gap-1">
      {needsSwitch && (
        <Button id="switch" size="sm" className="min-w-0 flex-1" disabled={busy} onClick={swap}>
          <ArrowLeftRight />
          <span className="truncate">{t('switchAccount')}</span>
        </Button>
      )}
      <Button
        id="edit-profile"
        variant="outline"
        size="sm"
        className={needsSwitch ? '' : 'w-full'}
        title={t('editProfile')}
        aria-label={t('editProfile')}
        onClick={onEdit}
      >
        <Pencil />
        {!needsSwitch && t('editProfile')}
      </Button>
    </div>
  );
}
