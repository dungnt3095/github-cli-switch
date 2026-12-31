import { useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import type { Fail } from './useNotify';

type Target = { repo: string; login: string };

/** Chuyển chủ và xoá repo: chỉ chạy sau khi gõ đúng tên. */
export function useDanger(to: Target, onGone: () => void, fail: Fail) {
  const { t } = useI18n();
  const [owner, setOwner] = useState('');
  const [pending, setPending] = useState<'transfer' | 'delete' | null>(null);

  const confirm = async (typed: string) => {
    const kind = pending;
    setPending(null);
    try {
      if (kind === 'transfer') await api.adminTransfer(to, owner.trim(), typed);
      else await api.adminDelete(to, typed);
      toast.success(t(kind === 'transfer' ? 'transferSent' : 'repoDeleted', to.repo));
      onGone();
    } catch (error) {
      fail(error);
    }
  };

  return { owner, setOwner, pending, setPending, confirm };
}
