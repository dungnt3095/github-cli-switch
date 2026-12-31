import { cn } from 'cn';
import { addRecent } from '@/lib/repoMarks';
import { Box, Button, Col, Flex, Input, Row, Text, PlainButton } from '@/components/common';
import { ArrowDownUp, Filter, Plus, Search } from 'lucide-react';
import { BookMarked } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import type { Repo } from '@/lib/api';
import { MenuButton } from './MenuButton';
import { RepoItem } from './RepoItem';
import { useRepoFilters, type FilterId, type SortId, type TabId } from './useRepoFilters';

type Props = {
  repos: { list: Repo[]; loading: boolean; error: string };
  selected: string | null;
  onSelect: (repo: Repo) => void;
  onCreate: () => void;
};

export function ReposPane({ repos: { list, loading, error }, selected, onSelect, onCreate }: Props) {
  const { t } = useI18n();
  const f = useRepoFilters(list);
  const filters: [FilterId, string][] = [
    ['all', t('filterAll')],
    ['private', t('visPrivate')],
    ['public', t('visPublic')],
    ['fork', t('tagFork')],
    ['archived', t('tagArchived')],
  ];
  const sorts: [SortId, string][] = [
    ['pushed', t('sortPushed')],
    ['name', t('sortName')],
  ];

  const tabs: [TabId, string][] = [
    ['all', t('tabAll')],
    ['favorite', t('filterFavorite')],
    ['recent', t('tabRecent')],
  ];

  return (
    <Col as="section" className="min-h-0 flex-[3] border-t pt-1.5">
      <Row justify="between" gap={2}>
        <Row as="h2" gap={1.5} className="min-w-0 font-bold">
          <BookMarked className="size-4 shrink-0" />
          <Text as="span" truncate>
            {t('reposTitle')}
          </Text>
          {list.length > 0 && (
            <Text as="span" tone="muted" className="font-normal">
              ({f.shown.length === list.length ? list.length : `${f.shown.length}/${list.length}`})
            </Text>
          )}
        </Row>
        <Flex gap={1.5} className="shrink-0">
          <Button
            id="create-repo"
            size="icon-sm"
            title={t('createRepo')}
            aria-label={t('createRepo')}
            onClick={onCreate}
          >
            <Plus />
          </Button>
          <MenuButton
            label={t('filter')}
            icon={Filter}
            highlight={f.filter !== 'all'}
            options={filters}
            value={f.filter}
            onChange={f.setFilter}
          />
          <MenuButton
            label={t('sort')}
            icon={ArrowDownUp}
            options={sorts}
            value={f.sort}
            onChange={f.setSort}
          />
        </Flex>
      </Row>
      <Box className="relative my-1.5">
        <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
        <Input
          type="search"
          value={f.query}
          onChange={(e) => f.setQuery(e.target.value)}
          placeholder={t('searchRepo')}
          className="h-8 bg-popover pl-8"
        />
      </Box>
      <Row gap={1} role="tablist" className="mb-1 shrink-0 border-b text-xs">
        {tabs.map(([id, label]) => (
          <PlainButton
            key={id}
            id={`repos-${id}`}
            role="tab"
            aria-selected={f.tab === id}
            className={cn(
              'flex-1 border-b-2 border-transparent py-1',
              f.tab === id && 'border-primary font-bold',
            )}
            onClick={() => f.setTab(id)}
          >
            {label}
          </PlainButton>
        ))}
      </Row>
      <Box as="ul" className="min-h-0 flex-1 overflow-y-auto">
        {loading && (
          <Box as="li" className="p-2 text-muted-foreground">
            {t('loadingRepos')}
          </Box>
        )}
        {error && (
          <Box as="li" className="selectable p-2 text-destructive">
            {error}
          </Box>
        )}
        {f.shown.map((r) => (
          <RepoItem
            key={r.fullName}
            repo={r}
            selected={r.fullName === selected}
            pinned={f.favorites.has(r.fullName)}
            onSelect={() => {
              addRecent(r.fullName);
              onSelect(r);
            }}
            onPin={() => f.toggleFavorite(r.fullName)}
          />
        ))}
      </Box>
    </Col>
  );
}
