import { BookMarked, GitBranch, GitCommitHorizontal } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/i18n/useI18n';

export type Hit = { kind: 'repo' | 'branch' | 'commit'; id: string; label: string; extra: string };

const icons = { repo: BookMarked, branch: GitBranch, commit: GitCommitHorizontal };

type Props = { hits: Hit[]; onPick: (hit: Hit) => void; onClose: () => void };

export function SearchDialog({ hits, onPick, onClose }: Props) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const found = hits.filter((h) => `${h.label} ${h.extra}`.toLowerCase().includes(q)).slice(0, 30);
  const row = (hit: Hit): ReactNode => {
    const Icon = icons[hit.kind];
    return (
      <li key={`${hit.kind}:${hit.id}`}>
        <button
          className="hit flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-secondary"
          onClick={() => onPick(hit)}
        >
          <Icon className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{hit.label}</span>
          <span className="text-xs text-muted-foreground">{hit.extra}</span>
        </button>
      </li>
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
        <ul className="max-h-80 overflow-y-auto">
          {found.map(row)}
          {found.length === 0 && <li className="p-2 text-muted-foreground">{t('noResults')}</li>}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
