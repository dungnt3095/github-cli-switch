import { Col, Grid, Text } from '@/components/common';
import { useCommitFiles } from '@/hooks/useCommitFiles';
import { useHistoryView } from '@/hooks/useHistoryView';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import type { Profile } from '@/lib/api';
import { ChangesPanel } from './ChangesPanel';
import { CommitFiles } from './CommitFiles';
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
  onSelect: (selection: Selection | null) => void;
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
  const { query, setQuery, graph, toggleGraph, commits, last, switchBranch } = useHistoryView(work, revision);
  const { status, refs } = work;
  const hash = selection?.type === 'commit' ? selection.hash : null;
  const files = useCommitFiles(work, hash);
  if (!status || !refs) return <Text tone="muted">{t('loading')}</Text>;
  return (
    <Grid gap={2} className="min-h-0 flex-1 grid-cols-[170px_minmax(0,1fr)] max-[1150px]:grid-cols-1">
      <RefTree
        status={status}
        refs={refs}
        revision={revision}
        onRevision={onRevision}
        onSwitch={switchBranch}
        onStash={onStashTab}
        onChanges={() => onSelect(null)}
      />
      <Col gap={2} className="min-h-0 min-w-0">
        <HistoryBar
          work={work}
          status={status}
          login={login}
          query={query}
          onQuery={setQuery}
          graph={graph}
          onGraph={toggleGraph}
        />
        <Grid cols={2} gap={2} className="min-h-0 flex-[3]">
          <Col panel className="min-h-0">
            <CommitList
              commits={commits}
              query={query}
              graph={graph}
              selected={hash}
              onSelect={(hash) => onSelect({ type: 'commit', hash })}
              onCopy={onCopy}
            />
          </Col>
          <Col panel className="min-h-0 min-w-0">
            <DiffPanel work={work} selection={selection} files={files} />
          </Col>
        </Grid>
        <Grid cols={2} gap={2} className="min-h-0 flex-[2]">
          {selection?.type === 'commit' ? (
            <CommitFiles
              hash={selection.hash}
              files={files}
              selected={selection.path ?? files[0]?.path ?? ''}
              onSelect={(path) => onSelect({ ...selection, path })}
              onBack={() => onSelect(null)}
              changes={status.files.length}
            />
          ) : (
            <ChangesPanel work={work} status={status} selection={selection} onSelect={onSelect} />
          )}
          <CommitForm work={work} status={status} login={login} profile={profile} last={last} />
        </Grid>
      </Col>
    </Grid>
  );
}
