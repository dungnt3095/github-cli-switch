import { Text } from '@/components/common';
import { CodeView } from '@/components/code/CodeView';
import type { Fail } from '@/hooks/useNotify';
import type { WorkTree } from '@/hooks/useWorkTree';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import type { Profile } from '@/lib/api';
import { ActionBar } from './ActionBar';
import { BranchesView } from './BranchesView';
import { ChangesView } from './ChangesView';
import { HistoryView } from './HistoryView';
import { RemoteView } from './RemoteView';
import { StashView } from './StashView';
import { TagsView } from './TagsView';
import type { Ask, GitTab, Selection } from './types';

type Props = {
  work: WorkTree;
  repo: string;
  tab: GitTab;
  onTab: (tab: GitTab) => void;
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

export function GitView(props: Props) {
  const { t } = useI18n();
  const { work, tab, onTab, ask, login } = props;
  const { status, dir } = work;

  const content = () => {
    if (tab === 'code' && dir) return <CodeView dir={dir} onCopy={props.onCopy} />;
    if (work.error) {
      return (
        <Text tone="danger" className="selectable">
          {errorText(t, work.error)}
        </Text>
      );
    }
    if (tab === 'branches') return <BranchesView work={work} />;
    if (tab === 'stash') return <StashView work={work} ask={ask} />;
    if (tab === 'tags') return <TagsView work={work} ask={ask} />;
    if (tab === 'remote') return <RemoteView work={work} onCopy={props.onCopy} />;
    if (tab === 'changes' && status) return <ChangesView {...props} status={status} />;
    return <HistoryView {...props} />;
  };

  return (
    <>
      {status && <ActionBar work={work} status={status} login={login} ask={ask} onTab={onTab} />}
      {content()}
    </>
  );
}
