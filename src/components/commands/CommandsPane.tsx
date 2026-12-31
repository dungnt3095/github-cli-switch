import { Search, SquareTerminal } from 'lucide-react';
import { useState } from 'react';
import { Card, CardTitle } from '@/components/common';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GENERAL_GROUPS, REPO_GROUPS } from '@/data/catalog';
import type { Command } from '@/hooks/useRunner';
import { useI18n } from '@/i18n/useI18n';
import type { Repo } from '@/lib/api';
import { CommandGroupList } from './CommandGroupList';
import { EmptyState } from './EmptyState';
import { FolderBar, type FolderActions } from './FolderBar';

type Props = {
  repo: Repo | null;
  folder: string | null;
  otherAccount: [string, string] | null;
  actions: FolderActions;
  onRun: (command: Command) => void;
  onOpenWeb: (url: string) => void;
};

export function CommandsPane({ repo, folder, otherAccount, actions, onRun, onOpenWeb }: Props) {
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();

  return (
    <Card>
      <CardTitle icon={SquareTerminal}>{t('actions')}</CardTitle>
      <div className="mt-2 min-h-0 flex-1 overflow-y-auto border-t pt-2.5">
        {!repo ? (
          <EmptyState />
        ) : (
          <>
            <div className="flex items-center justify-between gap-2.5">
              <h3 className="selectable text-base font-bold wrap-anywhere">{repo.fullName}</h3>
              <Button variant="outline" size="sm" onClick={() => onOpenWeb(repo.url)}>
                {t('openOnGithub')}
              </Button>
            </div>
            <p className="selectable text-muted-foreground">{repo.description || t('noDescription')}</p>
            <FolderBar folder={folder} actions={actions} />
            {otherAccount && (
              <p className="mt-2 rounded-lg bg-amber-100 p-2 text-xs text-amber-900">
                {t('otherAccount', ...otherAccount)}
              </p>
            )}
            <div className="relative my-2.5">
              <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('searchCommand')}
                className="bg-white pl-8"
              />
            </div>
            <CommandGroupList groups={REPO_GROUPS} repo={repo.fullName} query={query} open onRun={onRun} />
            <h4 className="mt-4 mb-1.5 font-bold">{t('generalCommands')}</h4>
            <CommandGroupList
              groups={GENERAL_GROUPS}
              repo={repo.fullName}
              query={query}
              open={false}
              onRun={onRun}
            />
          </>
        )}
      </div>
    </Card>
  );
}
