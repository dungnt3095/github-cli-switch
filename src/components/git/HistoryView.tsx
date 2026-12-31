import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Col, SplitPane, Text } from '@/components/common';
import { NotesView } from '@/components/notes/NotesView';
import { useCommitFiles } from '@/hooks/useCommitFiles';
import { useHistoryView } from '@/hooks/useHistoryView';
import type { Fail } from '@/hooks/useNotify';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import type { Profile } from '@/lib/api';
import { ChangesPanel } from './ChangesPanel';
import { CommitFiles } from './CommitFiles';
import { CommitForm } from './CommitForm';
import { CommitList } from './CommitList';
import { CommitToolbar } from './CommitToolbar';
import { DiffPanel } from './DiffPanel';
import type { Ask, Selection } from './types';

type Props = {
  work: WorkTree;
  repo: string;
  login: string | null;
  profile?: Profile;
  revision: string;
  onRevision: (revision: string) => void;
  selection: Selection | null;
  onSelect: (selection: Selection | null) => void;
  onCopy: (text: string) => void;
  ask: Ask;
  fail: Fail;
};

export function HistoryView(props: Props) {
  const { work, revision, onRevision, selection, onSelect } = props;
  const { t } = useI18n();
  const { query, setQuery, graph, toggleGraph, commits, last } = useHistoryView(work, revision);
  const { status } = work;
  const hash = selection?.type === 'commit' ? selection.hash : null;
  const files = useCommitFiles(work, hash);
  const wide = useMediaQuery('(min-width: 1200px)');
  const tall = useMediaQuery('(min-height: 760px)');
  if (!status) return <Text tone="muted">{t('loading')}</Text>;

  const list = (
    <Col panel className="min-h-0 min-w-0">
      <CommitToolbar
        status={status}
        revision={revision}
        onRevision={onRevision}
        query={query}
        onQuery={setQuery}
        graph={graph}
        onGraph={toggleGraph}
      />
      <CommitList
        commits={commits}
        query={query}
        graph={graph}
        selected={hash}
        onSelect={(next) => onSelect({ type: 'commit', hash: next })}
        onCopy={props.onCopy}
      />
    </Col>
  );
  const changed =
    selection?.type === 'commit' ? (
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
    );
  const diff = (
    <Col panel className="min-h-0 min-w-0">
      <DiffPanel work={work} selection={selection} files={files} />
    </Col>
  );
  // Cửa sổ rộng thì ba cột ngang, hẹp thì diff nằm dưới hai cột kia.
  const top = wide ? (
    <SplitPane id="history-list" initial={38}>
      {list}
      <SplitPane id="history-files" initial={38}>
        {changed}
        {diff}
      </SplitPane>
    </SplitPane>
  ) : (
    <SplitPane id="history-stack" initial={50} vertical>
      <SplitPane id="history-narrow" initial={55}>
        {list}
        {changed}
      </SplitPane>
      {diff}
    </SplitPane>
  );
  // Cửa sổ thấp thì bỏ hàng dưới, đã có tab Thay đổi và Ghi chú.
  if (!tall) return <Col className="min-h-0 flex-1 [&>*]:flex-1">{top}</Col>;

  return (
    <SplitPane id="history-rows" initial={60} vertical>
      {top}
      <SplitPane id="history-bottom" initial={50}>
        <CommitForm work={work} status={status} login={props.login} profile={props.profile} last={last} />
        <Col panel className="min-h-0 min-w-0 p-2">
          <NotesView repo={props.repo} folder={work.dir} ask={props.ask} fail={props.fail} compact />
        </Col>
      </SplitPane>
    </SplitPane>
  );
}
