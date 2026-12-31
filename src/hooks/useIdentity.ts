import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import type { useAccounts } from './useAccounts';
import type { Fail } from './useNotify';

type Options = { accounts: ReturnType<typeof useAccounts>; fail: Fail; onEdit: () => void };

/** Dùng chung cho danh sách tài khoản và trang Cài đặt. */
export function useIdentity({ accounts, fail, onEdit }: Options) {
  const { t } = useI18n();
  const pending = useRef(false);
  const [identityBusy, setIdentityBusy] = useState(false);
  const editIdentity = async (login: string) => {
    await accounts.select(login);
    onEdit();
  };
  const switchAccount = async (login: string, select = false) => {
    if (pending.current) return;
    const profile = accounts.state?.profiles[login];
    // Chưa lưu user.name/email thì mở form để nhập trước.
    if (!profile) return editIdentity(login);
    pending.current = true;
    setIdentityBusy(true);
    try {
      await api.switch(login, profile);
      if (select) await accounts.select(login);
      toast.success(t('switched', login));
    } catch (error) {
      fail(error);
    } finally {
      await accounts.load().catch(fail);
      pending.current = false;
      setIdentityBusy(false);
    }
  };
  const switchIdentity = (login: string) => switchAccount(login, true);
  return { editIdentity, switchIdentity, switchAccount, identityBusy };
}
