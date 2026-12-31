import { Col } from '@/components/common';
import { Archive, Check, CloudDownload, FileDiff, GitBranch, Tag } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import type { Refs, WorkStatus } from '@/lib/api';
import { TreeRow, TreeSection } from './TreeSection';

type Props = {
  status: WorkStatus;
  refs: Refs;
  revision: string;
  onRevision: (revision: string) => void;
  onSwitch: (branch: string) => void;
  onStash: () => void;
  onChanges: () => void;
};

export function RefTree({ status, refs, revision, onRevision, onSwitch, onStash, onChanges }: Props) {
  const { t } = useI18n();
  const branch = (name: string, ref: string, current: boolean) => (
    <TreeRow
      key={ref}
      icon={GitBranch}
      label={name}
      active={revision === ref}
      title={t('branchHint')}
      onClick={() => onRevision(revision === ref ? '' : ref)}
      onDoubleClick={() => onSwitch(name)}
      suffix={current ? <Check className="size-3.5 text-primary" /> : null}
    />
  );
  return (
    <Col gap={2} className="min-h-0 overflow-y-auto pr-1 text-xs max-[1150px]:hidden">
      <TreeSection title={t('workspace')}>
        <TreeRow
          icon={FileDiff}
          label={t('tabChanges')}
          onClick={onChanges}
          suffix={status.files.length || null}
        />
        <TreeRow
          icon={Archive}
          label={t('tabStash')}
          onClick={onStash}
          suffix={refs.stashes.length || null}
        />
      </TreeSection>
      <TreeSection title={`${t('localBranches')} (${status.branches.length})`}>
        {status.branches.map((name) => branch(name, name, name === status.branch))}
      </TreeSection>
      <TreeSection title={t('remoteBranches')}>
        {status.remoteBranches.map((name) => branch(name, `origin/${name}`, false))}
      </TreeSection>
      <TreeSection title={t('tabTags')}>
        {refs.tags.map((name) => (
          <TreeRow
            key={name}
            icon={Tag}
            label={name}
            active={revision === name}
            onClick={() => onRevision(revision === name ? '' : name)}
          />
        ))}
      </TreeSection>
      <TreeSection title={t('tabRemote')}>
        {refs.remotes.map((r) => (
          <TreeRow key={r.name} icon={CloudDownload} label={r.name} title={r.url} />
        ))}
      </TreeSection>
    </Col>
  );
}
