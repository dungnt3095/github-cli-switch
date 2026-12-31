import type { WorkTree } from '@/hooks/useWorkTree';
import { api, type PushPlan } from './api';
import { prefs } from './prefs';
import { createStore } from './store';

type Request = { plan: PushPlan; login: string; repo: string; answer: (ok: boolean) => void };
export const pushRequest = createStore<Request | null>(null);

function confirmPush(plan: PushPlan, login: string, repo: string): Promise<boolean> {
  if (!prefs.get().confirmPush && !plan.protected && plan.destination === plan.branch)
    return Promise.resolve(true);
  pushRequest.get()?.answer(false);
  return new Promise((resolve) =>
    pushRequest.set({
      login,
      repo,
      plan,
      answer: (ok) => {
        pushRequest.set(null);
        resolve(ok);
      },
    }),
  );
}

/** Xét quyền và hỏi trước cả phần commit hoặc pull của thao tác kết hợp. */
export async function pushWork(work: WorkTree, login: string, done: string, before?: () => Promise<void>) {
  const { dir, fullName, status } = work;
  if (!work.canPush || !login || !dir || !fullName || !status || work.busy) return false;
  return work.act(async () => {
    const plan = await api.workPreparePush(dir, fullName, login, status.branch);
    if (!work.isWriter(login)) return false;
    if (plan.head !== status.head) throw new Error('E:errPushChanged');
    if (!(await confirmPush(plan, login, fullName))) return false;
    if (before) {
      const current = await api.workStatus(dir);
      if (current.branch !== plan.branch || current.head !== plan.head) throw new Error('E:errPushChanged');
      if (!work.isWriter(login)) return false;
      await before();
      const next = await api.workStatus(dir);
      if (next.branch !== plan.branch) throw new Error('E:errPushChanged');
      plan.head = next.head;
    }
    if (!work.isWriter(login)) return false;
    await api.workSync(dir, fullName, 'push', login, plan);
  }, done);
}
