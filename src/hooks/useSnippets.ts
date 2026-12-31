import { useSyncExternalStore, type FormEvent } from 'react';
import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { saveSnippets, snippets } from '@/lib/snippets';
import { useForm } from './useForm';

export function useSnippets(ask: Ask) {
  const { t } = useI18n();
  const list = useSyncExternalStore(snippets.subscribe, snippets.get);
  const form = useForm({ name: '', text: '' });
  const ready = Boolean(form.values.name.trim() && form.values.text.trim());
  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    saveSnippets([...snippets.get(), { name: form.values.name.trim(), text: form.values.text }]);
    form.reset();
  };
  const remove = (index: number) =>
    ask({
      title: t('removeSnippetTitle', list[index].name),
      text: t('removeSnippetText'),
      confirm: t('drop'),
      action: async () => saveSnippets(snippets.get().filter((_, i) => i !== index)),
    });
  return { list, draft: form.values, change: form.change, ready, add, remove };
}
