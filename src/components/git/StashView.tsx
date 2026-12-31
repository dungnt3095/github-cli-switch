import { useStashActions } from '@/hooks/useStashActions';
import { Button } from '@/components/common';
import { Archive } from 'lucide-react';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { NameForm } from './NameForm';
import { RowList } from './RowList';
import type { Ask } from './types';

export function StashView({ work, ask }: { work: WorkTree; ask: Ask }) {
  const { t } = useI18n();
  const { refs, dir, busy } = work;
  const { run, drop } = useStashActions(work, ask);
  if (!refs || !dir) return null;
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
