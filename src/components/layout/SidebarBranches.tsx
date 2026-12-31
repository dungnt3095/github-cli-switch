import { Check, GitBranch, Plus, Search } from 'lucide-react';
import { Box, Button, Col, Heading, Input, Row, Text } from '@/components/common';
import { TreeRow, TreeSection } from '@/components/git/TreeSection';
import { useSidebarBranches } from '@/hooks/useSidebarBranches';
import type { View } from '@/hooks/useView';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';

type Props = { work: WorkTree; view: View; onView: (patch: Partial<View>) => void };

export function SidebarBranches({ work, view, onView }: Props) {
  const { t } = useI18n();
  const tree = useSidebarBranches(work, view, onView);
  const { status } = work;
  if (!status) return null;
  const row = (name: string, ref: string) => (
    <TreeRow
      key={ref}
      icon={GitBranch}
      label={name}
      active={view.revision === ref}
      title={`${name}\n${t('branchHint')}`}
      onClick={() => tree.show(ref)}
      onDoubleClick={() => tree.switchTo(name)}
      suffix={ref === status.branch ? <Check className="size-3.5 text-primary" /> : null}
    />
  );
  const { create, found } = tree;

  return (
    <Col as="section" className="min-h-0 flex-[2] border-t pt-1.5">
      <Row justify="between">
        <Heading as="h2" className="flex items-center gap-1.5">
          <GitBranch className="size-4" />
          {t('tabBranches')}
        </Heading>
        <Button size="icon-xs" title={t('newBranch')} aria-label={t('newBranch')} onClick={create.toggle}>
          <Plus />
        </Button>
      </Row>
      {create.name !== null && (
        <Box as="form" onSubmit={create.submit} className="mt-1">
          <Input
            required
            autoFocus
            autoComplete="off"
            aria-label={t('newBranch')}
            placeholder={t('branchName')}
            className="h-7 bg-popover text-xs"
            value={create.name}
            onChange={(e) => create.setName(e.target.value)}
          />
        </Box>
      )}
      <Row className="relative my-1">
        <Search className="absolute left-2 size-3.5 text-muted-foreground" />
        <Input
          id="sidebar-branch-search"
          type="search"
          value={tree.query}
          onChange={(e) => tree.setQuery(e.target.value)}
          placeholder={t('searchBranch')}
          className="h-7 bg-popover pl-7 text-xs"
        />
      </Row>
      <Col className="min-h-0 overflow-y-auto text-xs">
        <TreeSection title={`${t('localBranches')} (${status.branches.length})`}>
          {found.local.map((name) => row(name, name))}
        </TreeSection>
        <TreeSection title={t('remoteBranches')}>
          {found.remote.map((name) => row(name, `origin/${name}`))}
        </TreeSection>
        {found.hidden > 0 && (
          <Text tone="muted" className="p-1">
            {t('moreBranches', found.hidden)}
          </Text>
        )}
      </Col>
    </Col>
  );
}
