import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api, type ConfigEntry } from '@/lib/api';
import type { Fail } from './useNotify';

/** git config toàn cục. `stamp` đổi (vừa chuyển danh tính) thì đọc lại. */
export function useGitConfig(stamp: string, fail: Fail) {
  const { t } = useI18n();
  const [entries, setEntries] = useState<ConfigEntry[] | null>(null);
  const load = useCallback(() => api.configList().then(setEntries, fail), [fail]);
  useEffect(() => {
    load();
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, [load, stamp]);
  const save = async (key: string, value: string) => {
    try {
      await api.configSet(key, value);
      toast.success(t('saved'));
    } catch (error) {
      fail(error);
    }
    await load();
  };
  return { entries, save };
}
