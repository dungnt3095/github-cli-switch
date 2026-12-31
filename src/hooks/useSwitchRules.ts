import { useSyncExternalStore, type FormEvent } from 'react';
import { api } from '@/lib/api';
import { saveRules, switchRules, type SwitchRule } from '@/lib/switchRules';
import { useForm } from './useForm';
import type { Fail } from './useNotify';

export function useSwitchRules(login: string, fail: Fail) {
  const rules = useSyncExternalStore(switchRules.subscribe, switchRules.get);
  const form = useForm({ folder: '', login });
  const add = (event: FormEvent) => {
    event.preventDefault();
    const folder = form.values.folder.trim();
    if (!folder || !form.values.login) return;
    const others = switchRules.get().filter((rule) => rule.folder !== folder);
    saveRules([...others, { folder, login: form.values.login, enabled: true }]);
    form.change({ folder: '' });
  };
  const update = (folder: string, patch: Partial<SwitchRule>) =>
    saveRules(switchRules.get().map((rule) => (rule.folder === folder ? { ...rule, ...patch } : rule)));
  const remove = (folder: string) => saveRules(switchRules.get().filter((rule) => rule.folder !== folder));
  const browse = (title: string) =>
    api.pickFolder(title, null).then((folder) => folder && form.change({ folder }), fail);
  return { rules, draft: form.values, change: form.change, add, update, remove, browse };
}
