import { useState } from 'react';
import { useHistory } from '@/hooks/useHistory';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { api, type Profile } from '@/lib/api';
import { ChangesPanel } from './ChangesPanel';
import { CommitForm } from './CommitForm';
import { CommitList } from './CommitList';
import { DiffPanel } from './DiffPanel';
import { HistoryBar } from './HistoryBar';
import { RefTree } from './RefTree';
import type { Selection } from './types';

type Props = {
  work: WorkTree;
  login: string | null;
  profile?: Profile;
  revision: string;
  onRevision: (revision: string) => void;
  selection: Selection | null;
  onSelect: (selection: Selection) => void;
  onStashTab: () => void;
  onCopy: (text: string) => void;
};

export function HistoryView({
  work,
  login,
  profile,
  revision,
  onRevision,
  selection,
  onSelect,
  onStashTab,
  onCopy,
}: Props) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [graph, setGraph] = useState(true);
  const commits = useHistory(work, revision);
  const { status, refs } = work;
  if (!status || !refs) return <p className="text-muted-foreground">{t('loading')}</p>;
  // Đổi nội dung commit cuối chỉ đúng khi đang xem đúng commit HEAD.
  const last = commits.find((c) => c.hash === status.head);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[170px_minmax(0,1fr)] gap-2 max-[1150px]:grid-cols-1">
      <RefTree
        status={status}
        refs={refs}
        revision={revision}
        onRevision={onRevision}
        onSwitch={(branch) =>
          work.act(() => api.workSwitch(work.dir!, branch, false), t('switchedBranch', branch))
        }
        onStash={onStashTab}
      />
      <div className="flex min-h-0 min-w-0 flex-col gap-2">
        <HistoryBar
          work={work}
          status={status}
          login={login}
          query={query}
          onQuery={setQuery}
          graph={graph}
          onGraph={() => setGraph(!graph)}
        />
        <div className="grid min-h-0 flex-[3] grid-cols-2 gap-2">
          <div className="flex min-h-0 flex-col rounded-lg border bg-white">
            <CommitList
              commits={commits}
              query={query}
              graph={graph}
              selected={selection?.type === 'commit' ? selection.hash : null}
              onSelect={(hash) => onSelect({ type: 'commit', hash })}
              onCopy={onCopy}
            />
          </div>
          <div className="flex min-h-0 min-w-0 flex-col rounded-lg border bg-white">
            <DiffPanel work={work} selection={selection} />
          </div>
        </div>
        <div className="grid min-h-0 flex-[2] grid-cols-2 gap-2">
          <ChangesPanel work={work} status={status} selection={selection} onSelect={onSelect} />
          <CommitForm work={work} status={status} login={login} profile={profile} last={last} />
        </div>
      </div>
    </div>
  );
}
