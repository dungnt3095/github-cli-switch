import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { matchRule } from '@/lib/ruleMatch';
import { switchRules } from '@/lib/switchRules';
import type { useAccounts } from './useAccounts';
import type { Fail } from './useNotify';

/** Chỉ mở thao tác Git sau khi đã chọn đúng tài khoản cho thư mục. */
export function useAutoSwitch(folder: string | null, accounts: ReturnType<typeof useAccounts>, fail: Fail) {
  const { t } = useI18n();
  const repo = accounts.repo?.fullName;
  const key = folder && repo ? JSON.stringify([folder, repo]) : null;
  const [ready, setReady] = useState<string | null>(null);
  const queue = useRef(Promise.resolve());
  const latest = useEffectEvent(() => accounts);
  const apply = useEffectEvent(async (dir: string, name: string, cancelled: () => boolean) => {
    const rules = switchRules.get();
    if (!rules.some((rule) => rule.enabled)) return;
    const rule = matchRule(rules, dir, await api.homeDir());
    if (!rule || cancelled()) return;
    const { state, load } = latest();
    const profile = state?.profiles[rule.login];
    const account = state?.accounts.find((a) => a.login === rule.login);
    if (!state || !profile || !account) throw new Error('E:errSwitchRule|' + rule.login);
    const same = profile.name === state.git.name && profile.email === state.git.email;
    if (!account.active || !same) {
      await api.switch(rule.login, profile);
      await load();
    }
    if (cancelled()) return;
    if (latest().selected !== rule.login) await latest().select(rule.login, name);
    if (!cancelled() && (!account.active || !same)) toast.success(t('autoSwitched', rule.login));
  });

  useEffect(() => {
    let cancelled = false;
    // Tuần tự hoá các lần đổi gh vì chúng cùng sửa tài khoản toàn cục.
    queue.current = queue.current.then(async () => {
      if (cancelled) return;
      try {
        if (folder && repo) await apply(folder, repo, () => cancelled);
        if (!cancelled) setReady(key);
      } catch (error) {
        if (!cancelled) {
          latest().setRepo(null);
          fail(error);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [folder, repo, key, fail]);
  return key !== null && ready !== key;
}
