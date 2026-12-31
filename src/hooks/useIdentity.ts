import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import type { useAccounts } from './useAccounts';
import type { Fail } from './useNotify';

type Options = { accounts: ReturnType<typeof useAccounts>; fail: Fail; onEdit: () => void };

/** Chọn danh tính ở trang Cài đặt. */
export function useIdentity({ accounts, fail, onEdit }: Options) {
  const { t } = useI18n();
  const editIdentity = async (login: string) => {
    await accounts.select(login);
    onEdit();
  };
  const switchIdentity = async (login: string) => {
    const profile = accounts.state?.profiles[login];
    // Chưa lưu user.name/email thì mở form để nhập trước.
    if (!profile) return editIdentity(login);
    try {
      await api.switch(login, profile);
      await accounts.select(login);
      toast.success(t('switched', login));
    } catch (error) {
      fail(error);
    }
    await accounts.load();
  };
  return { editIdentity, switchIdentity };
}
