import { Cloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { RowList } from './RowList';

export function RemoteView({ work, onCopy }: { work: WorkTree; onCopy: (text: string) => void }) {
  const { t } = useI18n();
  const { refs, dir } = work;
  if (!refs || !dir) return null;
  return (
    <RowList
      icon={Cloud}
      empty={t('noRemote')}
      rows={refs.remotes.map((r) => ({
        id: r.name,
        title: r.name,
        note: r.url,
        actions: (
          <Button variant="outline" size="xs" onClick={() => onCopy(r.url)}>
            {t('copy')}
          </Button>
        ),
      }))}
    />
  );
}
