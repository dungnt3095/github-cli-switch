import { Col, SplitPane } from '@/components/common';
import type { WorkTree } from '@/hooks/useWorkTree';
import type { Profile, WorkStatus } from '@/lib/api';
import { ChangesPanel } from './ChangesPanel';
import { CommitForm } from './CommitForm';
import { DiffPanel } from './DiffPanel';
import type { Selection } from './types';

type Props = {
  work: WorkTree;
  status: WorkStatus;
  login: string | null;
  profile?: Profile;
  selection: Selection | null;
  onSelect: (selection: Selection | null) => void;
};

/** Tab Thay đổi: chọn file, xem diff, commit. */
export function ChangesView({ work, status, login, profile, selection, onSelect }: Props) {
  const current = selection?.type === 'work' ? selection : null;
  return (
    <SplitPane id="changes" initial={40}>
      <Col gap={2} className="min-h-0 [&>*]:flex-1">
        <ChangesPanel work={work} status={status} selection={current} onSelect={onSelect} />
        <CommitForm work={work} status={status} login={login} profile={profile} />
      </Col>
      <Col panel className="min-h-0 min-w-0">
        <DiffPanel work={work} selection={current} files={[]} />
      </Col>
    </SplitPane>
  );
}
