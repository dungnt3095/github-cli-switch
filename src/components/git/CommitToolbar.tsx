import { Search, Waypoints } from 'lucide-react';
import { Button, Input, Row, Text } from '@/components/common';
import { BranchPicker } from './BranchPicker';
import { useI18n } from '@/i18n/useI18n';
import type { WorkStatus } from '@/lib/api';

type Props = {
  status: WorkStatus;
  revision: string;
  onRevision: (revision: string) => void;
  query: string;
  onQuery: (query: string) => void;
  graph: boolean;
  onGraph: () => void;
};

/** Lọc danh sách commit: theo nhánh, theo từ khoá, bật tắt đồ thị. */
export function CommitToolbar(props: Props) {
  const { status, revision, onRevision, query, onQuery, graph, onGraph } = props;
  const { t } = useI18n();
  return (
    <Row gap={1.5} className="shrink-0 border-b p-1.5">
      {/* Repo có hàng nghìn nhánh nên dùng danh sách có ô tìm, chỉ vẽ tối đa 200 dòng. */}
      <BranchPicker
        id="revision"
        status={{
          ...status,
          branch: revision,
          remoteBranches: status.remoteBranches.map((b) => `origin/${b}`),
        }}
        disabled={false}
        onSwitch={onRevision}
        all={{ label: t('allBranches'), pick: () => onRevision('') }}
        className="h-7 w-32 justify-between px-2 text-xs"
        label={
          <Text as="span" truncate>
            {revision || t('allBranches')}
          </Text>
        }
      />
      <Row className="relative min-w-0 flex-1">
        <Search className="absolute left-2 size-3.5 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={t('searchCommit')}
          className="h-7 bg-popover pl-7 text-xs"
        />
      </Row>
      <Button
        variant={graph ? 'default' : 'outline'}
        size="icon-xs"
        aria-pressed={graph}
        title={t('graph')}
        aria-label={t('graph')}
        onClick={onGraph}
      >
        <Waypoints />
      </Button>
    </Row>
  );
}
