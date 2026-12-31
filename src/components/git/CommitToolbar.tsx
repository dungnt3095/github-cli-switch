import { Search, Waypoints } from 'lucide-react';
import { Button, Input, Row, Select } from '@/components/common';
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
  const branches = [...status.branches, ...status.remoteBranches.map((b) => `origin/${b}`)];
  // Đang xem một tag thì vẫn phải hiện đúng tên trong ô chọn.
  if (revision && !branches.includes(revision)) branches.unshift(revision);

  return (
    <Row gap={1.5} className="shrink-0 border-b p-1.5">
      <Select
        id="revision"
        aria-label={t('branch')}
        className="h-7 w-32 min-w-0 rounded-md border bg-popover px-1 text-xs"
        value={revision}
        options={[['', t('allBranches')], ...branches.map((b): [string, string] => [b, b])]}
        onChange={(e) => onRevision(e.target.value)}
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
