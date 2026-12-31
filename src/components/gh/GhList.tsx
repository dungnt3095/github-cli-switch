import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useGhItems } from '@/hooks/useGhItems';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import type { GhKind } from '@/lib/api';
import { GhRow } from './GhRow';

const titles = {
  pulls: 'navPulls',
  issues: 'navIssues',
  actions: 'navActions',
  releases: 'navReleases',
} as const;

export function GhList({ kind, repo, login }: { kind: GhKind; repo: string; login: string }) {
  const { t } = useI18n();
  const [version, setVersion] = useState(0);
  const { items, error } = useGhItems(kind, repo, login, version);
  return (
    <>
      <div className="flex shrink-0 items-center justify-between">
        <h3 className="font-bold">
          {t(titles[kind])} {items && `(${items.length})`}
        </h3>
        <Button variant="outline" size="xs" onClick={() => setVersion((v) => v + 1)}>
          <RefreshCw />
          {t('reload')}
        </Button>
      </div>
      {error !== undefined && <p className="selectable text-destructive">{errorText(t, error)}</p>}
      {!items && error === undefined && <p className="text-muted-foreground">{t('loading')}</p>}
      {items?.length === 0 && <p className="text-muted-foreground">{t('noResults')}</p>}
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {items?.map((item) => (
          <GhRow key={item.url} kind={kind} item={item} repo={repo} login={login} />
        ))}
      </ul>
    </>
  );
}
