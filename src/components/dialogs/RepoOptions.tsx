import { Checkbox, Input, Label, Row, Select } from '@/components/common';
import { FolderInput } from '@/components/FolderInput';
import type { NewRepo } from '@/hooks/useCreateRepo';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';

type Props = { repo: NewRepo; change: (patch: Partial<NewRepo>) => void; fail: Fail };

/** Tên, mô tả, quyền xem và các tuỳ chọn cho repo trống mới. */
export function RepoOptions({ repo, change, fail }: Props) {
  const { t } = useI18n();
  const check = (key: 'readme' | 'clone', label: string) => (
    <Row as="label" gap={2}>
      <Checkbox checked={repo[key]} onChange={(e) => change({ [key]: e.target.checked })} />
      {label}
    </Row>
  );
  return (
    <>
      <Label htmlFor="repo-name">{t('repoName')}</Label>
      <Input
        id="repo-name"
        required
        autoComplete="off"
        pattern="([A-Za-z0-9_.\-]+/)?[A-Za-z0-9_.\-]+"
        value={repo.name}
        onChange={(e) => change({ name: e.target.value })}
      />
      <Label htmlFor="repo-description">{t('repoDescription')}</Label>
      <Input
        id="repo-description"
        autoComplete="off"
        value={repo.description}
        onChange={(e) => change({ description: e.target.value })}
      />
      <Label htmlFor="repo-visibility">{t('visibility')}</Label>
      <Select
        id="repo-visibility"
        className="h-9 rounded-md border bg-popover px-2"
        value={repo.isPublic ? 'public' : 'private'}
        options={[
          ['private', t('visibilityPrivate')],
          ['public', t('visibilityPublic')],
        ]}
        onChange={(e) => change({ isPublic: e.target.value === 'public' })}
      />
      {repo.mode === 'new' && (
        <>
          {check('readme', t('addReadme'))}
          {check('clone', t('cloneAfter'))}
          {repo.clone && (
            <FolderInput
              id="repo-parent"
              value={repo.folder}
              onChange={(folder) => change({ folder })}
              fail={fail}
              required
            />
          )}
        </>
      )}
    </>
  );
}
