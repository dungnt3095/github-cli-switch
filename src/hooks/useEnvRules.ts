import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api, type Environment } from '@/lib/api';
import type { Target } from './useAdminSection';
import { useForm } from './useForm';
import type { Fail } from './useNotify';

type Rules = {
  waitTimer: number;
  selfReview: boolean;
  branches: string;
  reviewers: { type: string; id: number; name: string }[];
};

export function useEnvRules(
  to: Target,
  env: Environment,
  initial: Rules,
  saved: () => Promise<void>,
  fail: Fail,
) {
  const { t } = useI18n();
  const form = useForm(initial);
  const [user, setUser] = useState('');
  const [busy, setBusy] = useState(false);

  const work = async (action: () => Promise<void>) => {
    setBusy(true);
    await action().catch(fail);
    setBusy(false);
  };
  const addReviewer = () => {
    const name = user.trim();
    if (!name || busy) return;
    work(async () => {
      const found = await api.adminRead<{ id: number; type: string; login: string }>(to, {
        kind: 'user',
        name,
      });
      // Tổ chức không tự duyệt được; muốn thêm team thì làm trên GitHub.
      const reviewer = { type: 'User', id: found.id, name: found.login };
      form.change({ reviewers: [...form.values.reviewers.filter((r) => r.id !== found.id), reviewer] });
      setUser('');
    });
  };
  const dropReviewer = (id: number) =>
    form.change({ reviewers: form.values.reviewers.filter((r) => r.id !== id) });
  const save = (event: FormEvent) => {
    event.preventDefault();
    const { reviewers, ...rest } = form.values;
    work(async () => {
      await api.adminWrite(to, {
        kind: 'envRules',
        env: env.name,
        ...rest,
        reviewers: reviewers.map(({ type, id }) => ({ type, id })),
      });
      toast.success(t('rulesSaved'));
      await saved();
    });
  };

  return { ...form, user, setUser, addReviewer, dropReviewer, save, busy };
}
