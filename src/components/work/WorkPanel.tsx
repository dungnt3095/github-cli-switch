import { useState } from 'react';
import type { WorkTree } from '@/hooks/useWorkTree';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import type { Profile } from '@/lib/api';
import { BranchBar } from './BranchBar';
import { ChangeList } from './ChangeList';
import { CommitBox } from './CommitBox';

type Props = { dir: string; login: string | null; profile?: Profile; work: WorkTree };

export function WorkPanel({ dir, login, profile, work }: Props) {
  const { t } = useI18n();
  const [skipped, setSkipped] = useState(new Set<string>());
  const { status, error } = work;
  if (error) return <p className="selectable text-destructive">{errorText(t, error)}</p>;
  if (!status) return <p className="text-muted-foreground">{t('loading')}</p>;
  const chosen = status.files.filter((f) => !skipped.has(f.path));

  return (
    <div className="grid gap-3">
      <BranchBar dir={dir} login={login} work={work} status={status} />
      {status.files.length === 0 ? (
        <p className="rounded-lg bg-secondary p-3 text-center">{t('noChanges')}</p>
      ) : (
        <>
          <CommitBox dir={dir} work={work} status={status} chosen={chosen} profile={profile} />
          <ChangeList dir={dir} files={status.files} skipped={skipped} onSkip={setSkipped} />
        </>
      )}
    </div>
  );
}
