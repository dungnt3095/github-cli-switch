import { SquareTerminal } from 'lucide-react';
import { Card, CardTitle } from '@/components/common';
import { Button } from '@/components/ui/button';
import type { Command } from '@/hooks/useRunner';
import { useI18n } from '@/i18n/useI18n';
import type { Fail } from '@/hooks/useNotify';
import type { Profile, Repo } from '@/lib/api';
import { EmptyState } from './EmptyState';
import { FolderBar, type FolderActions } from './FolderBar';
import { RepoTabs } from './RepoTabs';

type Props = {
  repo: Repo | null;
  folder: string | null;
  otherAccount: [string, string] | null;
  actions: FolderActions;
  onRun: (command: Command) => void;
  onOpenWeb: (url: string) => void;
  login: string | null;
  profile?: Profile;
  fail: Fail;
};

export function CommandsPane({
  repo,
  folder,
  otherAccount,
  actions,
  onRun,
  onOpenWeb,
  login,
  profile,
  fail,
}: Props) {
  const { t } = useI18n();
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
            <RepoTabs
              repo={repo.fullName}
              folder={folder}
              login={login}
              profile={profile}
              onRun={onRun}
              fail={fail}
            />
          </>
        )}
      </div>
    </Card>
  );
}
