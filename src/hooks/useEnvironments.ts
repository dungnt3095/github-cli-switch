import { useState, type FormEvent } from 'react';
import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api, type Environment } from '@/lib/api';
import { useAdminSection, type Target } from './useAdminSection';
import type { Fail } from './useNotify';

export function useEnvironments(to: Target, ask: Ask, fail: Fail) {
  const { t } = useI18n();
  const section = useAdminSection<Environment[]>(to, { kind: 'environments' }, fail);
  const list = section.data ?? [];
  const [selected, setSelected] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const current = list.find((e) => e.name === selected) ?? list[0] ?? null;

  const create = async (event: FormEvent) => {
    event.preventDefault();
    const wanted = name.trim();
    if (!wanted || creating || !section.ready) return;
    // GitHub coi PUT trùng tên là cập nhật và có thể xoá luật đang có, nên chỉ chọn lại.
    const same = list.find((e) => e.name.toLowerCase() === wanted.toLowerCase());
    if (same) return setSelected(same.name);
    setCreating(true);
    try {
      await api.adminEnvironment(to, wanted, true);
      setName('');
      await section.reload();
      setSelected(wanted);
    } catch (error) {
      fail(error);
    }
    setCreating(false);
  };
  const remove = () =>
    current &&
    ask({
      title: t('deleteEnvTitle', current.name),
      text: t('deleteEnvText'),
      confirm: t('drop'),
      action: async () => {
        await api.adminEnvironment(to, current.name, false);
        await section.reload();
      },
    });

  return {
    ...section,
    list,
    current,
    name,
    setName,
    create,
    remove,
    select: setSelected,
    busy: creating || section.busy,
  };
}
