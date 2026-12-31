import { useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api, type State } from '@/lib/api';
import type { Fail } from './useNotify';

type Options = {
  login: string;
  state: State;
  onEdit: () => void;
  onChanged: () => Promise<unknown>;
  fail: Fail;
};

/** Chuyển sang tài khoản đang chọn kèm user.name / email đã lưu. */
export function useAccountSwitch({ login, state, onEdit, onChanged, fail }: Options) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const profile = state.profiles[login];
  const active = state.accounts.find((a) => a.active)?.login === login;
  const applied = profile && profile.name === state.git.name && profile.email === state.git.email;
  const needsSwitch = !active || Boolean(profile && !applied);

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

  return { busy, needsSwitch, swap };
}
