import { ArrowDownUp, BookMarked, Filter, Plus, Search } from 'lucide-react';
import { Card, CardTitle } from '@/components/common';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/i18n/useI18n';
import type { Repo } from '@/lib/api';
import { MenuButton } from './MenuButton';
import { RepoItem } from './RepoItem';
import { useRepoFilters, type FilterId, type SortId } from './useRepoFilters';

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
    ['favorite', t('filterFavorite')],
    ['private', t('visPrivate')],
    ['public', t('visPublic')],
    ['fork', t('tagFork')],
    ['archived', t('tagArchived')],
  ];
  const sorts: [SortId, string][] = [
    ['pushed', t('sortPushed')],
    ['name', t('sortName')],
  ];

  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <CardTitle icon={BookMarked}>
          {t('reposTitle')}{' '}
          {list.length > 0 && (
            <span className="font-normal text-muted-foreground">
              ({f.shown.length}/{list.length})
            </span>
          )}
        </CardTitle>
        <div className="flex gap-1.5">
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
        </div>
      </div>
      <div className="relative my-2">
        <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
        <Input
          type="search"
          value={f.query}
          onChange={(e) => f.setQuery(e.target.value)}
          placeholder={t('searchRepo')}
          className="bg-white pl-8"
        />
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {loading && <li className="p-2 text-muted-foreground">{t('loadingRepos')}</li>}
        {error && <li className="selectable p-2 text-destructive">{error}</li>}
        {f.shown.map((r) => (
          <RepoItem
            key={r.fullName}
            repo={r}
            selected={r.fullName === selected}
            pinned={f.favorites.has(r.fullName)}
            onSelect={() => onSelect(r)}
            onPin={() => f.toggleFavorite(r.fullName)}
          />
        ))}
      </ul>
    </Card>
  );
}
