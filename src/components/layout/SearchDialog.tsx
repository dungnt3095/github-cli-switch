import { useSearch, type Hit } from '@/hooks/useSearch';
import { Box, Input, PlainButton, Text } from '@/components/common';
import { BookMarked, GitBranch, GitCommitHorizontal } from 'lucide-react';
import { type ReactNode } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useI18n } from '@/i18n/useI18n';

const icons = { repo: BookMarked, branch: GitBranch, commit: GitCommitHorizontal };

type Props = { hits: Hit[]; onPick: (hit: Hit) => void; onClose: () => void };

export function SearchDialog({ hits, onPick, onClose }: Props) {
  const { t } = useI18n();
  const { query, setQuery, found } = useSearch(hits);
  const row = (hit: Hit): ReactNode => {
    const Icon = icons[hit.kind];
    return (
      <Box as="li" key={`${hit.kind}:${hit.id}`}>
        <PlainButton
          className="hit flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-secondary"
          onClick={() => onPick(hit)}
        >
          <Icon className="size-4 shrink-0 text-muted-foreground" />
          <Text as="span" truncate className="min-w-0 flex-1">
            {hit.label}
          </Text>
          <Text as="span" size="xs" tone="muted">
            {hit.extra}
          </Text>
        </PlainButton>
      </Box>
    );
  };
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('searchAll')}</DialogTitle>
        </DialogHeader>
        <Input
          id="search-input"
          autoFocus
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Box as="ul" className="max-h-80 overflow-y-auto">
          {found.map(row)}
          {found.length === 0 && (
            <Box as="li" className="p-2 text-muted-foreground">
              {t('noResults')}
            </Box>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
}
