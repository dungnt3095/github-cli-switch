import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api, type Person } from '@/lib/api';
import type { Fail } from './useNotify';
import { useRemote } from './useRemote';

export function usePeople(repo: string, login: string, ask: Ask, fail: Fail) {
  const { t } = useI18n();
  const to = { repo, login };
  const people = useRemote(`${login} ${repo}`, () => api.adminPeople(to), fail);
  const [user, setUser] = useState('');
  const [role, setRole] = useState('push');
  const [busy, setBusy] = useState(false);

  const send = async (name: string, permission: string) => {
    setBusy(true);
    try {
      await api.adminInvite(to, name, permission);
      toast.success(t('invited', name));
      setUser('');
      setRole('push');
      await people.reload();
    } catch (error) {
      fail(error);
    }
    setBusy(false);
  };
  const grant = (name: string, permission: string) => {
    if (busy) return;
    if (permission !== 'admin') return send(name, permission);
    ask({
      title: t('grantAdminTitle', name),
      text: t('grantAdminText', repo),
      confirm: t('grantAdminDo'),
      action: () => send(name, permission),
    });
  };
  const invite = (event: FormEvent) => {
    event.preventDefault();
    if (user.trim() && !busy) grant(user.trim(), role);
  };
  const remove = (person: Person) =>
    ask({
      title: t('removePersonTitle', person.login),
      text: t('removePersonText'),
      confirm: t('removeIt'),
      action: async () => {
        await api.adminUninvite(to, person.login, person.invitation);
        await people.reload();
      },
    });
  return { list: people.data, user, setUser, role, setRole, busy, invite, grant, remove };
}
