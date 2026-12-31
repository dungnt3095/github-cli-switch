import { Check } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { api, type Change, type Profile, type WorkStatus } from '@/lib/api';

type Props = { dir: string; work: WorkTree; status: WorkStatus; chosen: Change[]; profile?: Profile };

export function CommitBox({ dir, work, status, chosen, profile }: Props) {
  const { t } = useI18n();
  const [message, setMessage] = useState('');
  const { author } = status;
  const differs = profile && (profile.name !== author.name || profile.email !== author.email);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    // Đổi tên thì phải commit cả tên cũ.
    const paths = chosen.flatMap((f) => (f.from ? [f.path, f.from] : [f.path]));
    const all = chosen.length === status.files.length;
    if (await work.act(() => api.workCommit(dir, paths, all, message), t('committed'))) setMessage('');
  };

  return (
    <form onSubmit={submit} className="grid gap-1.5">
      <div className="flex gap-2">
        <Input
          id="commit-message"
          required
          autoComplete="off"
          placeholder={t('commitMessage')}
          className="bg-white"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <Button id="commit" type="submit" disabled={work.busy || chosen.length === 0 || !message.trim()}>
          <Check />
          {t('commit', chosen.length)}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {author.name ? t('commitAs', `${author.name} <${author.email}>`) : t('noAuthor')}{' '}
        {differs && (
          <button
            type="button"
            className="font-semibold text-primary underline"
            onClick={() => work.act(() => api.setIdentity(dir, profile), t('saved'))}
          >
            {t('useProfile', `${profile.name} <${profile.email}>`)}
          </button>
        )}
      </p>
    </form>
  );
}
