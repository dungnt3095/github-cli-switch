import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { PersonalPage, type PersonalKind } from '@/components/settings/personal/PersonalPage';
import type { useAppController } from '@/hooks/useAppController';
import { useIdentity } from '@/hooks/useIdentity';
import { I18nProvider } from '@/i18n/I18nProvider';
import { api } from '@/lib/api';
import type { UserRead } from '@/lib/api/user';

type App = ReturnType<typeof useAppController>;
const root = createRoot(document.body.appendChild(document.createElement('div')));
const errors: unknown[] = [];
const writes: string[] = [];
const fail = (e: unknown) => errors.push(e);
const profile = { name: 'Alice', email: 'alice@example.test' };
const state = {
  accounts: [{ login: 'alice', active: true, state: 'success' }],
  git: profile,
  profiles: { alice: profile, bob: profile },
};
const accounts = { state, select: async () => {}, load: async () => state } as App['accounts'];
const app = { selected: 'alice', fail, state, remove: {} } as App;
let identity: ReturnType<typeof useIdentity>;
let scopes = ['user:email', 'read:public_key', 'write:gpg_key'];

function Probe({ kind }: { kind: PersonalKind }) {
  identity = useIdentity({ accounts, fail, onEdit: () => {} });
  return <PersonalPage kind={kind} app={app} />;
}

function render(kind: PersonalKind) {
  flushSync(() =>
    root.render(
      <I18nProvider>
        <Probe kind={kind} />
      </I18nProvider>,
    ),
  );
}
const byId = (id: string) => document.getElementById(id) as HTMLInputElement;
function input(id: string, text: string) {
  const field = byId(id);
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')!.set!;
  setter.call(field, text);
  flushSync(() => field.dispatchEvent(new Event('input', { bubbles: true })));
}
function check(value: unknown, message: string) {
  if (!value) throw new Error(message);
}
async function until(ready: () => unknown) {
  for (let i = 0; i < 100; i++) {
    if (ready()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error('timeout ' + errors.join(', '));
}

async function run() {
  const delay = Promise.withResolvers<void>();
  api.accountInfo = async () => ({ scopes, helper: false, orgs: [], gpgKeys: 0 });
  api.sshList = async () => [{ name: 'work', publicKey: 'ssh-ed25519 abc', hosts: [], fingerprint: '' }];
  const data = {
    emails: [{ email: profile.email, verified: true, primary: true }],
    profile,
    gpgKeys: [{ id: 1, key_id: 'test-gpg' }],
    sshKeys: [{ id: 1, key: 'ssh-ed25519 other', title: 'test-ssh' }],
  };
  api.userRead = async <T,>(_: string, what: UserRead) => data[what.kind] as T;
  api.userWrite = async (_, change) => {
    writes.push(change.kind);
    await delay.promise;
  };
  render('profile');
  await until(() => document.body.textContent?.includes(profile.email));
  check(byId('grant-user') && !byId('grant-user:email'), 'user:email should only allow reading emails');
  render('cloudKeys');
  await until(() => byId('gpg-key') && document.body.textContent?.includes('test-ssh'));
  check(!byId('upload-work') && byId('grant-write:public_key'), 'read-only SSH');
  check(!byId('grant-admin:gpg_key'), 'admin is not needed to upload');
  const remove = document.querySelectorAll<HTMLButtonElement>('button:has(.lucide-trash-2)');
  remove[0].click();
  remove[1].click();
  await until(() => byId('grant-admin:gpg_key') && byId('grant-admin:public_key'));
  check(!writes.length, 'deleting without admin');
  input('gpg-key', '-----BEGIN PGP PRIVATE KEY BLOCK-----\nFAKE\n-----END PGP PRIVATE KEY BLOCK-----');
  byId('gpg-add').click();
  check(!byId('gpg-key').value && errors.pop() === 'E:errPublicGpg' && !writes.length, 'private key');
  const block = '-----BEGIN PGP PUBLIC KEY BLOCK-----\n\nFAKE\n-----END PGP PUBLIC KEY BLOCK-----';
  input('gpg-key', block + '\n' + block);
  check(byId('gpg-add').disabled, 'multiple blocks');
  input('gpg-key', block);
  check(!byId('gpg-add').disabled, 'write:gpg_key');

  scopes = ['user', 'admin:public_key', 'admin:gpg_key'];
  render('profile');
  await until(() => byId('profile-name') && document.body.textContent?.includes(profile.email));
  input('profile-name', 'Alice B');
  byId('profile-save').click();
  await until(() => byId('profile-name').disabled);
  check(writes.join() === 'profile', 'save once');
  delay.resolve();
  await until(() => !byId('profile-name').disabled);
  render('cloudKeys');
  await until(() => byId('upload-work') && byId('gpg-key'));
  check(!document.querySelector('[id^="grant-"]'), 'admin includes read/write');

  const switching = Promise.withResolvers<void>();
  api.switch = async (login) => {
    writes.push(login);
    await switching.promise;
  };
  const first = identity.switchAccount('bob');
  const second = identity.switchIdentity('alice');
  await until(() => identity.identityBusy);
  check(writes.join() === 'profile,bob', 'concurrent account switches');
  switching.resolve();
  await Promise.all([first, second]);
  await until(() => !identity.identityBusy);
  await identity.switchIdentity('alice');
  check(writes.join() === 'profile,bob,alice' && !errors.length, 'switch lock was not released');
  root.unmount();
}

run().then(
  () => (document.body.textContent = 'passed'),
  (error) => (document.body.textContent = String(error)),
);
