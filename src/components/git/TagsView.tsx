import { Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { NameForm } from './NameForm';
import { RowList } from './RowList';
import type { Ask } from './types';

export function TagsView({ work, ask }: { work: WorkTree; ask: Ask }) {
  const { t } = useI18n();
  const { refs, dir } = work;
  if (!refs || !dir) return null;
  const run = (name: string, remove: boolean) =>
    work.act(() => api.repoTag(dir, name, remove), t(remove ? 'tagDeleted' : 'tagCreated', name));
  return (
    <>
      <NameForm placeholder={t('tagName')} label={t('createTag')} onSubmit={(name) => run(name, false)} />
      <p className="text-xs text-muted-foreground">{t('tagLocalOnly')}</p>
      <RowList
        icon={Tag}
        empty={t('noTags')}
        rows={refs.tags.map((name) => ({
          id: name,
          title: name,
          actions: (
            <Button
              variant="outline"
              size="xs"
              className="text-destructive"
              onClick={() =>
                ask({
                  title: t('deleteTagTitle', name),
                  text: t('tagLocalOnly'),
                  confirm: t('drop'),
                  action: () => run(name, true),
                })
              }
            >
              {t('drop')}
            </Button>
          ),
        }))}
      />
    </>
  );
}
