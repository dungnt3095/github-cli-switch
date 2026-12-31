import { BranchPicker } from '@/components/git/BranchPicker';
import { useBranchActions } from '@/hooks/useBranchActions';
import { useRepoMarks } from '@/hooks/useRepoMarks';
import type { WorkTree } from '@/hooks/useWorkTree';
import { Box, Button, Row, Text, PlainButton } from '@/components/common';
import {
  BookMarked,
  Code,
  ExternalLink,
  Folder,
  Globe,
  Lock,
  MoreVertical,
  SquareTerminal,
  Star,
} from 'lucide-react';
import type { FolderActions } from '@/components/repo/actions';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useI18n } from '@/i18n/useI18n';
import type { Repo } from '@/lib/api';

type Props = {
  repo: Repo;
  folder: string | null;
  work: WorkTree;
  actions: FolderActions;
  onWeb: () => void;
};

export function RepoHeader({ repo, folder, work, actions, onWeb }: Props) {
  const { t } = useI18n();
  const [owner, name] = repo.fullName.split('/');
  const { change } = useBranchActions(work);
  const { favorites, toggleFavorite } = useRepoMarks();
  const pinned = favorites.has(repo.fullName);
  const pinLabel = t(pinned ? 'unpin' : 'pin');
  const Visibility = repo.private ? Lock : Globe;
  return (
    <Row wrap gap={2} className="shrink-0">
      <BookMarked className="size-6 text-primary" />
      <Box className="min-w-0 flex-1 basis-64">
        <Row as="h2" gap={2} className="selectable text-base">
          <Text as="span" truncate>
            {owner} / <Text as="b">{name}</Text>
          </Text>
          <Row as="span" gap={1} className="rounded-md bg-secondary px-1.5 py-0.5 text-[11px] text-primary">
            <Visibility className="size-3" />
            {t(repo.private ? 'visPrivate' : 'visPublic')}
          </Row>
          <PlainButton
            id="pin-repo"
            title={pinLabel}
            aria-label={pinLabel}
            aria-pressed={pinned}
            onClick={() => toggleFavorite(repo.fullName)}
          >
            <Star
              className={pinned ? 'size-4 fill-amber-400 text-amber-500' : 'size-4 text-muted-foreground'}
            />
          </PlainButton>
        </Row>
        <Text truncate size="xs" tone="muted" title={folder ?? undefined} className="selectable">
          {folder ?? (repo.description || t('noDescription'))}
        </Text>
      </Box>
      {folder && work.status && (
        <BranchPicker status={work.status} disabled={work.busy} onSwitch={(branch) => change(branch)} />
      )}
      {folder && (
        <>
          <Button
            id="vscode"
            title={t('vscode')}
            variant="outline"
            size="sm"
            onClick={() => actions.onVscode(folder)}
          >
            <Code />
            <Text as="span" className="max-[1400px]:hidden">
              {t('vscode')}
            </Text>
          </Button>
          <Button
            id="folder-terminal"
            title={t('terminal')}
            variant="outline"
            size="sm"
            onClick={() => actions.onShell(folder)}
          >
            <SquareTerminal />
            <Text as="span" className="max-[1400px]:hidden">
              {t('terminal')}
            </Text>
          </Button>
        </>
      )}
      <Button variant="outline" size="sm" title={t('openOnGithub')} onClick={onWeb}>
        <ExternalLink />
        <Text as="span" className="max-[1400px]:hidden">
          {t('openOnGithub')}
        </Text>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button id="more" variant="outline" size="icon-sm" title={t('more')} aria-label={t('more')}>
            <MoreVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {folder && (
            <DropdownMenuItem onSelect={() => actions.onOpen(folder)}>
              <Folder />
              {t('open')}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={actions.onChoose}>{t('chooseExisting')}</DropdownMenuItem>
          <DropdownMenuItem onSelect={actions.onClone}>
            {t(folder ? 'cloneElsewhere' : 'clone')}
          </DropdownMenuItem>
          {folder && (
            <DropdownMenuItem className="text-destructive" onSelect={() => actions.onRemove(folder)}>
              {t('removeLocal')}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </Row>
  );
}
