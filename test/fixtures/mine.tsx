import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { useMyCount } from '@/hooks/useMyCount';
import { api } from '@/lib/api';

const root = createRoot(document.body.appendChild(document.createElement('div')));
let mine: ReturnType<typeof useMyCount>;
function Probe({ login }: { login: string | null }) {
  mine = useMyCount(login);
  return null;
}

const render = (login: string | null) => flushSync(() => root.render(<Probe login={login} />));
async function waitCount(count: number) {
  for (let i = 0; i < 100; i++) {
    if (mine.count === count) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(`expected ${count}, received ${mine.count}`);
}

async function run() {
  let calls = 0;
  let issues = 2;
  api.ghItems = async (kind, _, login) => {
    calls++;
    const count = login === 'bob' ? 0 : kind === 'myIssues' ? issues : 1;
    return Array.from({ length: count }, (_, id) => ({
      id,
      title: login,
      url: String(id),
      meta: '',
      state: 'open',
      date: '',
    }));
  };
  render(null);
  if (calls) throw new Error('requested items before selecting an account');
  render('alice');
  await waitCount(3);
  issues++;
  mine.reload();
  await waitCount(4);
  if (mine.myIssues.items?.length !== 3 || mine.myPulls.items?.length !== 1) throw new Error('stale list');
  render('bob');
  if (mine.count || mine.myPulls.items || mine.myIssues.items) throw new Error('previous account visible');
  root.unmount();
}

run().then(
  () => (document.body.textContent = 'passed'),
  (error) => (document.body.textContent = String(error)),
);
