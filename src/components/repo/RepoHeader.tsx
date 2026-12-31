import { Box, Button, Row, Text } from '@/components/common';
import {
  BookMarked,
  Code,
  ExternalLink,
  Folder,
  Globe,
  Lock,
  MoreVertical,
  SquareTerminal,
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

type Props = { repo: Repo; folder: string | null; actions: FolderActions; onWeb: () => void };

export function RepoHeader({ repo, folder, actions, onWeb }: Props) {
  const { t } = useI18n();
  const [owner, name] = repo.fullName.split('/');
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
        </Row>
        <Text truncate size="xs" tone="muted" title={folder ?? undefined} className="selectable">
          {folder ?? (repo.description || t('noDescription'))}
        </Text>
      </Box>
      {folder && (
        <>
          <Button id="vscode" variant="outline" size="sm" onClick={() => actions.onVscode(folder)}>
            <Code />
            {t('vscode')}
          </Button>
          <Button id="folder-terminal" variant="outline" size="sm" onClick={() => actions.onShell(folder)}>
            <SquareTerminal />
            {t('terminal')}
          </Button>
        </>
      )}
      <Button variant="outline" size="sm" onClick={onWeb}>
        <ExternalLink />
        {t('openOnGithub')}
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
