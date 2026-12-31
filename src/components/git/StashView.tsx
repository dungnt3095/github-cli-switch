import { Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { api, type StashAction } from '@/lib/api';
import { NameForm } from './NameForm';
import { RowList } from './RowList';
import type { Ask } from './types';

export function StashView({ work, ask }: { work: WorkTree; ask: Ask }) {
  const { t } = useI18n();
  const { refs, dir, busy } = work;
  if (!refs || !dir) return null;
  const run = (action: StashAction, index: number, message = '') =>
    work.act(() => api.repoStash(dir, action, index, message), t('stashDone'));
  const drop = (index: number, message: string) =>
    ask({ title: t('dropStashTitle'), text: message, confirm: t('drop'), action: () => run('drop', index) });
  return (
    <>
      <NameForm
        placeholder={t('stashMessage')}
        label={t('stashAll')}
        required={false}
        onSubmit={(m) => run('push', 0, m)}
      />
      <RowList
        icon={Archive}
        empty={t('noStash')}
        rows={refs.stashes.map((s) => ({
          id: String(s.index),
          title: s.message,
          note: `stash@{${s.index}}`,
          actions: (
            <>
              <Button size="xs" disabled={busy} onClick={() => run('pop', s.index)}>
                {t('pop')}
              </Button>
              <Button variant="outline" size="xs" disabled={busy} onClick={() => run('apply', s.index)}>
                {t('apply')}
              </Button>
              <Button
                variant="outline"
                size="xs"
                className="text-destructive"
                disabled={busy}
                onClick={() => drop(s.index, s.message)}
              >
                {t('drop')}
              </Button>
            </>
          ),
        }))}
      />
    </>
  );
}
