import { ExternalLink, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useGhItems } from '@/hooks/useGhItems';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import { api, type GhKind } from '@/lib/api';
import { ago } from '@/lib/time';

const titles = {
  pulls: 'navPulls',
  issues: 'navIssues',
  actions: 'navActions',
  releases: 'navReleases',
} as const;
const good = ['open', 'success'];
const bad = ['failure', 'cancelled', 'closed'];

export function GhList({ kind, repo, login }: { kind: GhKind; repo: string; login: string }) {
  const { t, lang } = useI18n();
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
          <li key={item.url} className="flex items-center gap-2 border-b py-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{item.title}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {item.meta} {item.date && `· ${ago(Date.parse(item.date) / 1000, lang)}`}
              </span>
            </span>
            {item.state && (
              <span
                className={`rounded bg-secondary px-1.5 text-xs ${good.includes(item.state) ? 'text-emerald-700' : bad.includes(item.state) ? 'text-red-700' : ''}`}
              >
                {item.state}
              </span>
            )}
            <Button
              variant="outline"
              size="icon-sm"
              title={t('openOnGithub')}
              aria-label={t('openOnGithub')}
              onClick={() => api.open(item.url)}
            >
              <ExternalLink />
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
}
