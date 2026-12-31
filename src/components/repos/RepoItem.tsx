import { Button, PlainButton, Row, Text } from '@/components/common';
import { cn } from 'cn';
import { Globe, Lock, Star } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import type { Repo } from '@/lib/api';

type Props = { repo: Repo; selected: boolean; pinned: boolean; onSelect: () => void; onPin: () => void };

export function RepoItem({ repo, selected, pinned, onSelect, onPin }: Props) {
  const { t } = useI18n();
  const Icon = repo.private ? Lock : Globe;
  const pinLabel = t(pinned ? 'unpin' : 'pin');
  const [owner, name] = repo.fullName.split('/');
  const tags = [
    owner,
    t(repo.private ? 'visPrivate' : 'visPublic'),
    repo.fork && t('tagFork'),
    repo.archived && t('tagArchived'),
  ];
  return (
    <Row as="li" className={cn('rounded-lg border-b hover:bg-secondary', selected && 'bg-secondary')}>
      <PlainButton className="repo flex min-w-0 flex-1 items-center gap-2 p-1.5 text-left" onClick={onSelect}>
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <Text as="span" className="min-w-0">
          <Text as="span" truncate weight="medium" title={repo.fullName} className="block">
            {name}
          </Text>
          <Text as="span" truncate size="small" tone="muted" className="block">
            {tags.filter(Boolean).join(' · ')}
          </Text>
        </Text>
      </PlainButton>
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
    </Row>
  );
}
