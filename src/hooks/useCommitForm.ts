import { useState, type FormEvent } from 'react';
import { useI18n } from '@/i18n/useI18n';
import { api, type Commit, type Profile, type WorkStatus } from '@/lib/api';
import { pushWork } from '@/lib/confirmPush';
import type { WorkTree } from './useWorkTree';

type Options = { login: string | null; work: WorkTree; status: WorkStatus; profile?: Profile; last?: Commit };

export function useCommitForm({ login, work, status, profile, last }: Options) {
  const { t } = useI18n();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  // Nhớ đang sửa commit nào: đổi nhánh hay có commit mới thì tự bỏ chế độ sửa.
  const [amending, setAmending] = useState<string | null>(null);
  const current = `${status.branch} ${status.head}`;
  const amend = amending === current;
  if (amending && !amend) {
    setAmending(null);
    setSubject('');
    setBody('');
  }
  const staged = status.files.filter((f) => f.index !== '.').length;
  const { author } = status;
  const differs = profile && (profile.name !== author.name || profile.email !== author.email);
  const disabled = work.busy || !subject.trim() || (!amend && staged === 0);

  const toggleAmend = (on: boolean) => {
    setAmending(on ? current : null);
    // Sửa commit cuối thì điền sẵn nội dung cũ.
    setSubject(on && last ? last.subject : '');
    setBody(on && last ? last.body : '');
  };
  const commit = async () => {
    const done = await work.act(
      () =>
        api.workCommit(work.dir!, subject, body, amend ? { branch: status.branch, head: status.head } : null),
      t('committed'),
    );
    if (done) toggleAmend(false);
    return done;
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    commit();
  };
  const commitAndPush = async () => {
    if (!login || disabled || amend) return;
    await pushWork(work, login, t('pushed'), async () => {
      await api.workCommit(work.dir!, subject, body, null);
      toggleAmend(false);
    });
  };
  const applyProfile = () => profile && work.act(() => api.setIdentity(work.dir!, profile), t('saved'));

  return {
    subject,
    setSubject,
    body,
    setBody,
    amend,
    toggleAmend,
    staged,
    author,
    differs,
    disabled,
    submit,
    commitAndPush,
    applyProfile,
  };
}
