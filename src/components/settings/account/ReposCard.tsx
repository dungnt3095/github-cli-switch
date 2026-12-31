import { BookMarked, Star } from 'lucide-react';
import { useState } from 'react';
import { Button, Input, PlainButton, Row, Text } from '@/components/common';
import { SettingsCard } from '@/components/settings/SettingsCard';
import type { useAppController } from '@/hooks/useAppController';
import { useAccountRepos } from '@/hooks/useAccountRepos';
import { useI18n } from '@/i18n/useI18n';

export function ReposCard({ app }: { app: ReturnType<typeof useAppController> }) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const repos = useAccountRepos(app, query);
  return (
    <SettingsCard icon={BookMarked} title={t('accountRepos')} note={t('accountReposNote')}>
      <Input
        id="account-repo-search"
        type="search"
        aria-label={t('searchRepo')}
        placeholder={t('searchRepo')}
        className="h-8 text-xs"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {repos.shown.map(({ repo, local, pinned }) => (
        <Row key={repo.fullName} gap={2} className="border-t pt-2">
          <PlainButton className="min-w-0 flex-1 text-left" onClick={() => repos.open(repo)}>
            <Text size="xs" truncate>
              {repo.fullName}
            </Text>
          </PlainButton>
          <Text as="span" size="tiny" tone="muted">
            {local ? t('onThisMachine') : t(repo.private ? 'visPrivate' : 'visPublic')}
          </Text>
          <PlainButton
            title={t(pinned ? 'unpin' : 'pin')}
            aria-label={t(pinned ? 'unpin' : 'pin')}
            aria-pressed={pinned}
            onClick={() => repos.pin(repo.fullName)}
          >
            <Star
              className={pinned ? 'size-4 fill-amber-400 text-amber-500' : 'size-4 text-muted-foreground'}
            />
          </PlainButton>
        </Row>
      ))}
      {repos.total > repos.shown.length && (
        <Button variant="ghost" size="sm" className="self-start" onClick={repos.viewAll}>
          {t('viewAll', repos.total)}
        </Button>
      )}
    </SettingsCard>
  );
}
