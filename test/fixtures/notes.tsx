import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { Ask } from '@/components/git/types';
import { useNotes, type Notes } from '@/hooks/useNotes';
import { I18nProvider } from '@/i18n/I18nProvider';
import { api } from '@/lib/api';
import { drafts, noteFolder } from '@/lib/noteStore';

let notes: Notes;
const prompts: Parameters<Ask>[0][] = [];
const errors: unknown[] = [];
function Editor() {
  notes = useNotes(
    'repo',
    (error) => errors.push(error),
    (request) => prompts.push(request),
  );
  return null;
}

function check(ok: boolean, message: string) {
  if (!ok) throw new Error(message);
}

async function until(ready: () => boolean, message: string) {
  for (let i = 0; i < 50; i++) {
    if (ready()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(message);
}

async function run() {
  noteFolder.set('repo', 'A');
  let disk = 'v1';
  let writes = 0;
  api.notesList = async (dir) => [{ name: dir + '.md', modified: 0 }];
  api.notesRead = async () => disk;
  api.notesSave = async (_dir, _name, content, expected) => {
    check(expected === disk, 'wrong expected version');
    disk = content;
    writes++;
  };
  api.pickFolder = async () => 'B';
  const root = createRoot(document.createElement('div'));
  flushSync(() =>
    root.render(
      <I18nProvider>
        <Editor />
      </I18nProvider>,
    ),
  );
  await until(() => notes.doc.name === 'A.md', 'initial note');
  const edit = (content: string) => flushSync(() => notes.edit({ content }));
  edit('draft');
  flushSync(notes.create);
  disk = 'external edit';
  await notes.open('A.md');
  await until(() => notes.doc.content === 'draft', 'restore draft');
  await notes.save();
  check(prompts.length === 1 && writes === 0, 'silent overwrite');
  prompts.pop(); // Huỷ xác nhận.
  check(drafts.get('repo', 'A', 'A.md')?.content === 'draft' && disk === 'external edit', 'cancel');
  await notes.save();
  await prompts.pop()!.action();
  await until(() => !notes.dirty, 'confirmed save');
  check(writes === 1 && disk === 'draft', 'overwrite');

  // Bản nháp cũ chưa lưu phiên bản gốc cũng cần người dùng xác nhận.
  drafts.set('repo', 'A', 'legacy.md', { title: 'legacy', content: 'old draft' });
  await notes.open('legacy.md');
  await until(() => notes.doc.name === 'legacy.md', 'legacy draft');
  await notes.save();
  check(prompts.length === 1 && writes === 1, 'legacy overwrite');
  prompts.pop();
  await notes.open('A.md');
  await until(() => notes.doc.name === 'A.md', 'reopen A');

  const delayed = Promise.withResolvers<Awaited<ReturnType<typeof api.notesList>>>();
  const list = api.notesList;
  let readsA = 0;
  api.notesList = (dir) => {
    if (dir === 'B') return list(dir);
    readsA++;
    return delayed.promise;
  };
  window.dispatchEvent(new Event('focus'));
  const pending = Promise.withResolvers<void>();
  api.notesSave = () => pending.promise;
  edit('saving');
  const saving = notes.save();
  edit('draft'); // Hoàn tác trong lúc lưu, bản gốc tiếp theo phải là phần vừa ghi.
  await notes.changeFolder();
  await until(() => notes.files?.[0]?.name === 'B.md', 'switch to B');
  pending.resolve();
  await saving;
  const draft = drafts.get('repo', 'A', 'A.md');
  check(draft?.content === 'draft' && draft.base === 'saving', 'undo while saving');
  check(readsA === 1, 'save started another request for A');
  delayed.resolve([{ name: 'old.md', modified: 0 }]);
  await new Promise((resolve) => setTimeout(resolve, 50));
  check(notes.files?.[0]?.name === 'B.md', 'late save replaced B');
  check(errors.length === 0, String(errors));
  root.unmount();
}

run().then(
  () => (document.body.textContent = 'passed'),
  (reason) => (document.body.textContent = String(reason)),
);
