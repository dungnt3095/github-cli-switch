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
import { Button } from '@/components/ui/button';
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
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <BookMarked className="size-6 text-primary" />
      <div className="min-w-0 flex-1 basis-64">
        <h2 className="selectable flex items-center gap-2 text-base">
          <span className="truncate">
            {owner} / <b>{name}</b>
          </span>
          <span className="flex items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5 text-[11px] text-primary">
            <Visibility className="size-3" />
            {t(repo.private ? 'visPrivate' : 'visPublic')}
          </span>
        </h2>
        <p className="selectable truncate text-xs text-muted-foreground" title={folder ?? undefined}>
          {folder ?? (repo.description || t('noDescription'))}
        </p>
      </div>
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
    </div>
  );
}
