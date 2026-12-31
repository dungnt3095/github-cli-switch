import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Key } from '@/i18n/dictionaries';
import { useI18n } from '@/i18n/useI18n';
import { api, type Profile, type State } from '@/lib/api';
import type { Fail } from './useNotify';

type Options = { login: string; state: State; onChanged: () => Promise<unknown>; fail: Fail };

/** Form user.name / user.email của một tài khoản (component được tạo lại cho mỗi acc). */
export function useProfileForm({ login, state, onChanged, fail }: Options) {
  const { t } = useI18n();
  const saved = state.profiles[login];
  const fromGit = !saved && state.git.name.toLowerCase() === login.toLowerCase() && Boolean(state.git.email);
  const [form, setForm] = useState<Profile>(saved ?? (fromGit ? state.git : { name: '', email: '' }));
  const [note, setNote] = useState<Key | null>(saved ? null : fromGit ? 'noteFromGit' : 'noteFetching');
  const typed = useRef(false);

  useEffect(() => {
    if (saved || fromGit) return;
    let alive = true;
    api
      .suggest(login)
      .then((profile) => {
        // Người dùng đã đổi acc khác hoặc đã tự gõ trong lúc chờ.
        if (!alive || typed.current) return;
        setForm(profile);
        setNote('noteFromGithub');
      })
      .catch(fail);
    return () => {
      alive = false;
    };
  }, [login]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (patch: Partial<Profile>) => {
    typed.current = true;
    setForm((current) => ({ ...current, ...patch }));
  };

  const submit = async (kind: 'switch' | 'save') => {
    try {
      await api[kind](login, form);
      setNote(null);
      toast.success(kind === 'switch' ? t('switched', login) : t('saved'));
    } catch (error) {
      fail(error);
    }
    await onChanged(); // luôn đọc lại, kể cả khi chuyển dở dang
  };

  return { form, note, change, submit };
}
