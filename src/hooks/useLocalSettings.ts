import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api, type Profile } from '@/lib/api';
import type { Fail } from './useNotify';
import { useRemote } from './useRemote';

export function useLocalSettings(folder: string, fail: Fail) {
  const { t } = useI18n();
  const local = useRemote(folder, () => api.adminLocal(folder), fail);
  const [edited, setEdited] = useState<Profile | null>(null);
  const saved = { name: local.data?.name ?? '', email: local.data?.email ?? '' };
  const draft = edited ?? saved;

  const apply = async (profile: Profile) => {
    try {
      await api.setIdentity(folder, profile);
      toast.success(t('identitySaved'));
      await local.reload();
      setEdited(null);
    } catch (error) {
      fail(error);
    }
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    apply(draft);
  };
  const change = (patch: Partial<Profile>) => setEdited({ ...draft, ...patch });

  return { data: local.data, draft, change, save, apply };
}
