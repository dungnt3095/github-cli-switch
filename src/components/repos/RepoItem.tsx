import { cn } from 'cn';
import { Globe, Lock, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/useI18n';
import type { Repo } from '@/lib/api';

type Props = { repo: Repo; selected: boolean; pinned: boolean; onSelect: () => void; onPin: () => void };

export function RepoItem({ repo, selected, pinned, onSelect, onPin }: Props) {
  const { t } = useI18n();
  const Icon = repo.private ? Lock : Globe;
  const pinLabel = t(pinned ? 'unpin' : 'pin');
  const tags = [
    t(repo.private ? 'visPrivate' : 'visPublic'),
    repo.fork && t('tagFork'),
    repo.archived && t('tagArchived'),
  ];
  return (
    <li
      className={cn('flex items-center rounded-lg border-b hover:bg-secondary', selected && 'bg-secondary')}
    >
      <button className="repo flex min-w-0 flex-1 items-center gap-2.5 p-2 text-left" onClick={onSelect}>
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0">
          <span className="block font-medium wrap-anywhere">{repo.fullName}</span>
          <span className="block text-[11.5px] text-muted-foreground">
            {tags.filter(Boolean).join(' · ')}
          </span>
        </span>
      </button>
      <Button
        variant="ghost"
        size="icon-sm"
        title={pinLabel}
        aria-label={`${pinLabel}: ${repo.fullName}`}
        aria-pressed={pinned}
        onClick={onPin}
      >
        <Star className={pinned ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'} />
      </Button>
    </li>
  );
}
