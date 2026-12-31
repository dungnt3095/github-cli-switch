import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { noteFileName } from '@/lib/markdown.js';
import { drafts, noteFolder, type Draft } from '@/lib/noteStore';
import { useNoteFiles } from './useNoteFiles';
import type { Fail } from './useNotify';

/** `name` null là ghi chú chưa lưu; `saved` là nội dung đang có trên đĩa; `id` đổi khi mở tài liệu khác. */
type Doc = Draft & { id: number; name: string | null; saved: string | null };

let opened = 0;
const blank = (repo: string): Doc => {
  const draft = drafts.get(repo, null, '');
  return { id: ++opened, name: null, saved: null, title: draft?.title ?? '', content: draft?.content ?? '' };
};

/** Ghi chú của một repo. */
export function useNotes(repo: string, fail: Fail, ask: Ask) {
  const { t } = useI18n();
  const [dir, setDir] = useState(() => noteFolder.get(repo));
  const [doc, setDoc] = useState(() => blank(repo));
  const { files, error, reload } = useNoteFiles(dir);
  const touched = useRef(false);
  const saving = useRef(false);
  /** Số của lượt đọc mới nhất; đổi tài liệu hay thư mục thì kết quả đọc cũ bị bỏ. */
  const reading = useRef(0);
  const dirty = doc.content !== (doc.saved ?? '') || (doc.name === null && doc.title !== '');

  const edit = (patch: Partial<Doc>) => {
    touched.current = true;
    const next = { ...doc, ...patch };
    // Đang lưu thì luôn giữ nháp: hoàn tác về bản cũ lúc này vẫn là khác với bản sắp ghi.
    const changed =
      saving.current || next.content !== (next.saved ?? '') || (next.name === null && next.title !== '');
    const { title, content, base } = next;
    drafts.set(repo, dir, next.name ?? '', changed ? { title, content, base } : null);
    setDoc(next);
  };

  const open = async (name: string, from = dir) => {
    touched.current = true;
    const request = ++reading.current;
    try {
      const saved = await api.notesRead(from!, name);
      if (request !== reading.current) return;
      const draft = drafts.get(repo, from, name);
      const content = draft?.content ?? saved;
      const base = content === saved ? saved : draft?.base;
      setDoc({ id: ++opened, name, saved, base, title: name.slice(0, -3), content });
    } catch (reason) {
      fail(reason);
    }
  };

  // Lần đầu mở: hiện ghi chú sửa gần nhất, trừ khi đang soạn dở một ghi chú mới.
  const first = files?.[0]?.name;
  useEffect(() => {
    if (!first || touched.current || drafts.get(repo, null, '')) return;
    const timer = setTimeout(() => open(first), 0);
    return () => clearTimeout(timer);
  }, [first]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickFolder = async () => {
    const picked = await api.pickFolder(t('chooseNoteFolder'), dir);
    if (picked) {
      reading.current++;
      noteFolder.set(repo, picked);
      setDir(picked);
    }
    return picked;
  };
  const changeFolder = async () => {
    try {
      if (await pickFolder()) setDoc(blank(repo));
    } catch (reason) {
      fail(reason);
    }
  };

  const persist = async () => {
    const name = doc.name ?? noteFileName(doc.title);
    if (!name) return toast.error(t('noteNeedsTitle'));
    if (saving.current) return;
    saving.current = true;
    try {
      // Chưa có thư mục thì hỏi lúc lưu, rồi nhớ cho repo này.
      const target = dir ?? (await pickFolder());
      if (!target) return;
      const { id, content } = doc;
      await api.notesSave(target, name, content, doc.saved);
      drafts.saved(repo, target, doc.name, name, content);
      touched.current = true;
      // Giữ chữ gõ thêm trong lúc chờ; đã mở tài liệu khác thì để yên.
      const title = name.slice(0, -3);
      setDoc((now) => (now.id === id ? { ...now, name, title, saved: content, base: content } : now));
      toast.success(t('noteSaved', name));
      await reload(target);
    } catch (reason) {
      // Lưu hỏng: nháp giống hệt bản trên đĩa thì bỏ, khỏi báo là chưa lưu.
      if (doc.name && drafts.get(repo, dir, doc.name)?.content === doc.saved) {
        drafts.set(repo, dir, doc.name, null);
      }
      fail(reason);
    } finally {
      saving.current = false;
    }
  };

  const save = () => {
    if (!doc.name || doc.base === doc.saved || !dirty) return persist();
    ask({
      title: t('overwriteNote', doc.name),
      text: t('draftConflict'),
      confirm: t('overwrite'),
      action: persist,
    });
  };
  const create = () => {
    reading.current++;
    touched.current = true;
    setDoc(blank(repo));
  };
  const discard = () => {
    reading.current++;
    drafts.set(repo, dir, doc.name ?? '', null);
    if (doc.name) open(doc.name);
    else setDoc(blank(repo));
  };
  const remove = (name: string) =>
    ask({
      title: t('deleteNoteTitle', name),
      text: t('deleteNoteText'),
      confirm: t('drop'),
      action: async () => {
        await api.notesRemove(dir!, name);
        reading.current++;
        drafts.set(repo, dir, name, null);
        setDoc(blank(repo));
        await reload(dir!);
      },
    });

  const unsaved = drafts.names(repo, dir);
  return { dir, files, error, doc, dirty, unsaved, edit, open, create, save, discard, remove, changeFolder };
}

export type Notes = ReturnType<typeof useNotes>;
