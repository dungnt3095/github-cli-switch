import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api, type SshKey } from '@/lib/api';
import type { Fail } from './useNotify';

const empty = { name: '', comment: '', passphrase: '' };

export function useSshKeys(ask: Ask, fail: Fail) {
  const { t } = useI18n();
  const [keys, setKeys] = useState<SshKey[] | null>(null);
  const [form, setForm] = useState<typeof empty | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api.sshList().then(setKeys, fail), [fail]);
  useEffect(() => {
    load();
  }, [load]);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    if (!form || busy) return;
    setBusy(true);
    try {
      await api.sshCreate(form.name.trim(), form.comment.trim(), form.passphrase);
      toast.success(t('keyCreated', form.name.trim()));
      setForm(null);
      await load();
    } catch (error) {
      fail(error);
    }
    setBusy(false);
  };
  const remove = (name: string) =>
    ask({
      title: t('deleteKeyTitle', name),
      text: t('deleteKeyText'),
      confirm: t('drop'),
      action: async () => {
        await api.sshRemove(name);
        await load();
      },
    });
  return {
    keys,
    form,
    busy,
    create,
    remove,
    toggleForm: () => setForm(form ? null : empty),
    change: (patch: Partial<typeof empty>) => setForm((now) => now && { ...now, ...patch }),
  };
}
