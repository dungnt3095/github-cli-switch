import { useTagActions } from '@/hooks/useTagActions';
import { Button, Text } from '@/components/common';
import { Tag } from 'lucide-react';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { NameForm } from './NameForm';
import { RowList } from './RowList';
import type { Ask } from './types';

export function TagsView({ work, ask }: { work: WorkTree; ask: Ask }) {
  const { t } = useI18n();
  const { refs, dir } = work;
  const { create, remove } = useTagActions(work, ask);
  if (!refs || !dir) return null;
  return (
    <>
      <NameForm placeholder={t('tagName')} label={t('createTag')} onSubmit={create} />
      <Text size="xs" tone="muted">
        {t('tagLocalOnly')}
      </Text>
      <RowList
        icon={Tag}
        empty={t('noTags')}
        rows={refs.tags.map((name) => ({
          id: name,
          title: name,
          actions: (
            <Button variant="outline" size="xs" className="text-destructive" onClick={() => remove(name)}>
              {t('drop')}
            </Button>
          ),
        }))}
      />
    </>
  );
}
