import { useState, type FormEvent } from 'react';
import { useI18n } from '@/i18n/useI18n';
import { api, type Commit, type Profile, type WorkStatus } from '@/lib/api';
import type { WorkTree } from './useWorkTree';

type Options = { work: WorkTree; status: WorkStatus; profile?: Profile; last?: Commit };

export function useCommitForm({ work, status, profile, last }: Options) {
  const { t } = useI18n();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [amend, setAmend] = useState(false);
  const staged = status.files.filter((f) => f.index !== '.').length;
  const { author } = status;
  const differs = profile && (profile.name !== author.name || profile.email !== author.email);
  const disabled = work.busy || !subject.trim() || (!amend && staged === 0);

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
    applyProfile,
  };
}
