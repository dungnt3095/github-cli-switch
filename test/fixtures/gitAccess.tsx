import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { Ask } from '@/components/git/types';
import { useAccounts } from '@/hooks/useAccounts';
import { useAutoSwitch } from '@/hooks/useAutoSwitch';
import { usePeople } from '@/hooks/usePeople';
import type { WorkTree } from '@/hooks/useWorkTree';
import { I18nProvider } from '@/i18n/I18nProvider';
import { api, type Repo } from '@/lib/api';
import { pushRequest, pushWork } from '@/lib/confirmPush';
import { saveRules } from '@/lib/switchRules';

const repo: Repo = {
  fullName: 'demo/web',
  description: null,
  archived: false,
  private: true,
  canPush: true,
  fork: false,
  url: '',
};
let accounts: ReturnType<typeof useAccounts>;
let people: ReturnType<typeof usePeople>;
let switching = true;
const prompts: Parameters<Ask>[0][] = [];
const errors: unknown[] = [];
const fail = (error: unknown) => errors.push(error);

function Probe() {
  accounts = useAccounts(fail);
  switching = useAutoSwitch(accounts.repo ? '/project/web' : null, accounts, fail);
  people = usePeople(repo.fullName, 'alice', (request) => prompts.push(request), fail);
  return null;
}
function check(ok: boolean, message: string) {
  if (!ok) throw new Error(message);
}
async function until(ready: () => boolean) {
  for (let i = 0; i < 100; i++) {
    if (ready()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error('timeout ' + errors.join(', '));
}

async function run() {
  let active = 'alice';
  const invites: string[] = [];
  const writes: string[] = [];
  const profile = (name: string) => ({ name, email: name + '@example.test' });
  api.state = async () => ({
    git: profile(active),
    profiles: { bob: profile('bob') },
    accounts: ['alice', 'bob'].map((login) => ({ login, active: active === login, state: 'success' })),
  });
  api.repos = async (login) => [{ ...repo, canPush: login === 'alice' }];
  api.homeDir = async () => '/home/test';
  api.switch = async (login) => {
    active = login;
  };
  api.adminPeople = async () => [];
  api.adminInvite = async (_to, user, role) => {
    invites.push(user + ' ' + role);
  };
  saveRules([{ folder: '/project', login: 'bob', enabled: true }]);
  const root = createRoot(document.createElement('div'));
  root.render(
    <I18nProvider>
      <Probe />
    </I18nProvider>,
  );
  await until(() => accounts?.selected === 'alice');
  flushSync(() => accounts.setRepo(repo));
  check(switching, 'Git enabled while switching');
  await until(() => !switching);
  check(accounts.active === 'bob' && accounts.selected === 'bob', 'wrong active or selected login');
  check(accounts.repo?.canPush === false, 'push access leaked from alice');
  flushSync(() => accounts.patch(repo));
  check(accounts.repo?.canPush === false, 'patch overwrote account permissions');

  const plan = { branch: 'main', destination: 'main', head: 'v1', protected: true };
  const work = {
    dir: '/project/web',
    fullName: repo.fullName,
    status: plan,
    canPush: accounts.repo?.canPush,
    isWriter: (login: string) => login === accounts.selected,
    act: async (fn: () => Promise<void | false>) => (await fn()) !== false,
  } as unknown as WorkTree;
  const before = async () => {
    writes.push('commit');
  };
  api.workPreparePush = async () => ({ ...plan });
  api.workSync = async (_dir, _repo, action, login) => {
    writes.push(action + ' ' + login);
  };
  check(!(await pushWork(work, 'bob', 'done', before)), 'read only');
  work.canPush = true;
  const pending = pushWork(work, accounts.selected!, 'done', before);
  await until(() => !!pushRequest.get());
  pushRequest.get()?.answer(false);
  check(!(await pending) && !writes.length, 'cancelled push changed local state');
  const stale = pushWork(work, 'bob', 'done');
  await until(() => !!pushRequest.get());
  work.isWriter = () => false;
  pushRequest.get()?.answer(true);
  check(!(await stale) && !writes.length, 'push completed for a stale session');
  work.isWriter = (login) => login === accounts.selected;
  plan.protected = false;
  await pushWork(work, accounts.selected!, 'done');
  check(writes.join() === 'push bob', 'wrong push account');
  api.workPreparePush = async () => {
    throw new Error('permission revoked');
  };
  await pushWork(work, 'bob', 'done', before).catch(fail);
  check(errors.length === 1 && writes.length === 1, 'permission revoked before commit');

  flushSync(() => people.setRole('admin'));
  people.grant('first', people.role);
  check(prompts.length === 1 && !invites.length, 'admin granted before confirmation');
  await prompts[0].action();
  await until(() => people.role === 'push' && !people.busy);
  await people.grant('second', people.role);
  check(invites.join() === 'first admin,second push', 'admin carried over');
  root.unmount();
}

run().then(
  () => (document.body.textContent = 'passed'),
  (reason) => (document.body.textContent = String(reason)),
);
