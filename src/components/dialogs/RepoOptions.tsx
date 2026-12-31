import { FolderInput } from '@/components/FolderInput';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { NewRepo } from '@/hooks/useCreateRepo';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';

type Props = { repo: NewRepo; change: (patch: Partial<NewRepo>) => void; fail: Fail };

/** Tên, mô tả, quyền xem và các tuỳ chọn cho repo trống mới. */
export function RepoOptions({ repo, change, fail }: Props) {
  const { t } = useI18n();
  const check = (key: 'readme' | 'clone', label: string) => (
    <label className="flex items-center gap-2">
      <input type="checkbox" checked={repo[key]} onChange={(e) => change({ [key]: e.target.checked })} />
      {label}
    </label>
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
      <select
        id="repo-visibility"
        className="h-9 rounded-md border bg-white px-2"
        value={repo.isPublic ? 'public' : 'private'}
        onChange={(e) => change({ isPublic: e.target.value === 'public' })}
      >
        <option value="private">{t('visibilityPrivate')}</option>
        <option value="public">{t('visibilityPublic')}</option>
      </select>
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
