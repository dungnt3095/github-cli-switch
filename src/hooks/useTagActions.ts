import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import type { WorkTree } from './useWorkTree';

export function useTagActions(work: WorkTree, ask: Ask) {
  const { t } = useI18n();
  const run = (name: string, remove: boolean) =>
    work.act(() => api.repoTag(work.dir!, name, remove), t(remove ? 'tagDeleted' : 'tagCreated', name));
  const create = (name: string) => run(name, false);
  const remove = (name: string) =>
    ask({
      title: t('deleteTagTitle', name),
      text: t('tagLocalOnly'),
      confirm: t('drop'),
      action: () => run(name, true),
    });
  return { create, remove };
}
