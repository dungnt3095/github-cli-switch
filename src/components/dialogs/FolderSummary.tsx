import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import type { useFolderPreview } from '@/hooks/useFolderPreview';
import type { Profile } from '@/lib/api';

type Props = {
  result: ReturnType<typeof useFolderPreview>;
  accepted: boolean;
  profile?: Profile;
  onAccept: (accepted: boolean) => void;
};

export function FolderSummary({ result, accepted, profile, onAccept }: Props) {
  const { t } = useI18n();
  if (!result) return <p className="text-xs text-muted-foreground">{t('checkingFolder')}</p>;
  if (!result.preview) return <p className="text-xs text-destructive">{errorText(t, result.error)}</p>;
  const { hasRemote, hasCommits, files, sensitive } = result.preview;
  if (hasRemote) return <p className="text-xs text-destructive">{t('errHasRemote')}</p>;
  return (
    <div className="grid gap-2 text-xs">
      <p className="rounded-lg bg-secondary p-2">{hasCommits ? t('willPush') : t('willCommit', files)}</p>
      {!hasCommits && profile && <p>{t('author', `${profile.name} <${profile.email}>`)}</p>}
      {!hasCommits && !profile && <p className="text-destructive">{t('errNoIdentity')}</p>}
      {hasCommits && files > 0 && <p className="text-amber-800">{t('notPushed', files)}</p>}
      {sensitive.length > 0 && (
        <div className="rounded-lg bg-amber-100 p-2 text-amber-900">
          <p>{t('secretFiles')}</p>
          <ul className="selectable my-1 max-h-20 overflow-y-auto font-mono">
            {sensitive.map((file) => (
              <li key={file}>{file}</li>
            ))}
          </ul>
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" checked={accepted} onChange={(e) => onAccept(e.target.checked)} />
            {t('secretConfirm')}
          </label>
        </div>
      )}
    </div>
  );
}
