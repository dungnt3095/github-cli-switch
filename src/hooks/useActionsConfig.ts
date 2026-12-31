import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api, type RepoValue } from '@/lib/api';
import type { Fail } from './useNotify';
import { useRemote } from './useRemote';

const blank = { secret: true, name: '', value: '' };

/** Secrets, variables của cả repo (`env` rỗng) hoặc của một environment. */
export function useActionsConfig(repo: string, login: string, env: string, ask: Ask, fail: Fail) {
  const { t } = useI18n();
  const to = { repo, login };
  const [draft, setDraft] = useState(blank);
  const [busy, setBusy] = useState(false);
  const at = { ...to, env: env || null };
  const values = useRemote(`${login} ${repo} ${env}`, () => api.adminValues(at), fail);

  const work = async (action: () => Promise<void>) => {
    setBusy(true);
    await action().catch(fail);
    setBusy(false);
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name || !draft.value || busy) return;
    work(async () => {
      await api.adminValueSet(at, draft.secret, name, draft.value);
      toast.success(t('valueSaved', name));
      setDraft({ ...blank, secret: draft.secret });
      await values.reload();
    });
  };
  const remove = (secret: boolean, item: RepoValue) =>
    ask({
      title: t('deleteValueTitle', item.name),
      text: t('deleteValueText'),
      confirm: t('drop'),
      action: async () => {
        await api.adminValueDelete(at, secret, item.name);
        await values.reload();
      },
    });
  const edit = (secret: boolean, item: RepoValue) =>
    setDraft({ secret, name: item.name, value: item.value ?? '' });
  const change = (patch: Partial<typeof blank>) => setDraft((now) => ({ ...now, ...patch }));

  return { values: values.data, draft, change, edit, save, remove, busy };
}
