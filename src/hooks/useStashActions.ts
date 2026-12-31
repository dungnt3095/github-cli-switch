import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api, type StashAction } from '@/lib/api';
import type { WorkTree } from './useWorkTree';

export function useStashActions(work: WorkTree, ask: Ask) {
  const { t } = useI18n();
  const run = (action: StashAction, index: number, message = '') =>
    work.act(() => api.repoStash(work.dir!, action, index, message), t('stashDone'));
  const drop = (index: number, message: string) =>
    ask({ title: t('dropStashTitle'), text: message, confirm: t('drop'), action: () => run('drop', index) });
  return { run, drop };
}
