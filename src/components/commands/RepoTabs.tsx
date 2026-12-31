import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { WorkPanel } from '@/components/work/WorkPanel';
import type { Fail } from '@/hooks/useNotify';
import type { Command } from '@/hooks/useRunner';
import { useWorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import type { Profile } from '@/lib/api';
import { CommandList } from './CommandList';

type Props = {
  repo: string;
  folder: string | null;
  login: string | null;
  profile?: Profile;
  onRun: (command: Command) => void;
  fail: Fail;
};

/** Có bản clone trên máy thì thêm tab "Thay đổi" bên cạnh danh sách lệnh. */
export function RepoTabs({ repo, folder, login, profile, onRun, fail }: Props) {
  const { t } = useI18n();
  const [tab, setTab] = useState<'changes' | 'commands'>('changes');
  const work = useWorkTree(folder, fail);
  const count = work.status?.files.length;
  const showChanges = folder && tab === 'changes';

  return (
    <div className="mt-2.5">
      {folder && (
        <div role="tablist" className="mb-2.5 flex gap-1.5">
          {(['changes', 'commands'] as const).map((id) => (
            <Button
              key={id}
              id={`tab-${id}`}
              role="tab"
              size="sm"
              aria-selected={tab === id}
              variant={tab === id ? 'default' : 'outline'}
              onClick={() => setTab(id)}
            >
              {id === 'changes' ? t('tabChanges') : t('tabCommands')}
              {id === 'changes' && count ? ` (${count})` : ''}
            </Button>
          ))}
        </div>
      )}
      {showChanges ? (
        <WorkPanel key={folder} dir={folder} login={login} profile={profile} work={work} />
      ) : (
        <CommandList repo={repo} onRun={onRun} />
      )}
    </div>
  );
}
