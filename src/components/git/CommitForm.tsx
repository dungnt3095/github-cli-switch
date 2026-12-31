import { Check } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import { api, type Commit, type Profile, type WorkStatus } from '@/lib/api';

type Props = { work: WorkTree; status: WorkStatus; login: string | null; profile?: Profile; last?: Commit };

export function CommitForm({ work, status, login, profile, last }: Props) {
  const { t } = useI18n();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [amend, setAmend] = useState(false);
  const staged = status.files.filter((f) => f.index !== '.').length;
  const { author } = status;
  const differs = profile && (profile.name !== author.name || profile.email !== author.email);

  const toggleAmend = (on: boolean) => {
    setAmend(on);
    // Sửa commit cuối thì điền sẵn nội dung cũ.
    setSubject(on && last ? last.subject : '');
    setBody(on && last ? last.body : '');
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await work.act(() => api.workCommit(work.dir!, subject, body, amend), t('committed')))
      toggleAmend(false);
  };

  return (
    <form
      onSubmit={submit}
      className="flex min-h-0 flex-col gap-1.5 overflow-y-auto rounded-lg border bg-white p-2"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-bold">{t('commitInfo')}</h3>
        <label className="flex items-center gap-1.5 text-xs">
          <input
            id="amend"
            type="checkbox"
            checked={amend}
            disabled={!last}
            onChange={(e) => toggleAmend(e.target.checked)}
          />
          {t('amend')}
        </label>
      </div>
      {amend && status.upstream && status.ahead === 0 && (
        <p className="text-xs text-amber-700">{t('amendPushed')}</p>
      )}
      <Input
        id="commit-message"
        required
        autoComplete="off"
        placeholder={t('commitMessage')}
        className="h-8 shrink-0"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      />
      <textarea
        className="min-h-12 flex-1 resize-none rounded-md border p-2 select-text"
        placeholder={t('commitBody')}
        aria-label={t('commitBody')}
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="flex items-center gap-2">
        {login && <Avatar login={login} className="size-6 text-[10px]" />}
        <p className="min-w-0 flex-1 text-xs">
          <span className="block truncate" title={`${author.name} <${author.email}>`}>
            {author.name ? `${author.name} <${author.email}>` : t('noAuthor')}
          </span>
          {differs && (
            <button
              type="button"
              className="block max-w-full truncate font-semibold text-primary underline"
              onClick={() => work.act(() => api.setIdentity(work.dir!, profile), t('saved'))}
            >
              {t('useProfile', `${profile.name} <${profile.email}>`)}
            </button>
          )}
        </p>
        <Button
          id="commit"
          type="submit"
          size="sm"
          disabled={work.busy || !subject.trim() || (!amend && staged === 0)}
        >
          <Check />
          {t('commitButton', staged)}
        </Button>
      </div>
    </form>
  );
}
