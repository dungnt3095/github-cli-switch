import { useCommandSearch } from '@/hooks/useCommandSearch';
import { Box, Heading, Input } from '@/components/common';
import { Search } from 'lucide-react';
import { GENERAL_GROUPS, REPO_GROUPS } from '@/data/catalog';
import type { Command } from '@/hooks/useRunner';
import { useI18n } from '@/i18n/useI18n';
import { CommandGroupList } from './CommandGroupList';

export function CommandList({ repo, onRun }: { repo: string; onRun: (command: Command) => void }) {
  const { t } = useI18n();
  const { search, setSearch, query } = useCommandSearch();

  return (
    <>
      <Box className="relative mb-2.5">
        <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('searchCommand')}
          className="bg-popover pl-8"
        />
      </Box>
      <CommandGroupList groups={REPO_GROUPS} repo={repo} query={query} open onRun={onRun} />
      <Heading as="h4" className="mt-4 mb-1.5">
        {t('generalCommands')}
      </Heading>
      <CommandGroupList groups={GENERAL_GROUPS} repo={repo} query={query} open={false} onRun={onRun} />
    </>
  );
}
