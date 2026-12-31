import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { noteFileName } from '@/lib/markdown.js';
import { drafts, noteFolder } from '@/lib/noteStore';
import { useNoteFiles } from './useNoteFiles';
import type { Fail } from './useNotify';

/** `name` null là ghi chú chưa lưu; `saved` là nội dung đang có trên đĩa. */
type Doc = { name: string | null; title: string; content: string; saved: string | null };

const blank = (repo: string): Doc => {
  const draft = drafts.all(repo)[''];
  return { name: null, saved: null, title: draft?.title ?? '', content: draft?.content ?? '' };
};

/** Ghi chú của một repo. */
export function useNotes(repo: string, fail: Fail, ask: Ask) {
  const { t } = useI18n();
  const [dir, setDir] = useState(() => noteFolder.get(repo));
  const [doc, setDoc] = useState(() => blank(repo));
  const { files, error, reload } = useNoteFiles(dir);
  const touched = useRef(false);
  const dirty = doc.content !== (doc.saved ?? '') || (doc.name === null && doc.title !== '');

  const edit = (patch: Partial<Doc>) => {
    touched.current = true;
    const next = { ...doc, ...patch };
    const changed = next.content !== (next.saved ?? '') || (next.name === null && next.title !== '');
    drafts.set(repo, next.name ?? '', changed ? { title: next.title, content: next.content } : null);
    setDoc(next);
  };

  const open = async (name: string, from = dir) => {
    touched.current = true;
    try {
      const saved = await api.notesRead(from!, name);
      setDoc({ name, saved, title: name.slice(0, -3), content: drafts.all(repo)[name]?.content ?? saved });
    } catch (reason) {
      fail(reason);
    }
  };

  // Lần đầu mở: hiện ghi chú sửa gần nhất, trừ khi đang soạn dở một ghi chú mới.
  const first = files?.[0]?.name;
  useEffect(() => {
    if (!first || touched.current || drafts.all(repo)['']) return;
    const timer = setTimeout(() => open(first), 0);
    return () => clearTimeout(timer);
  }, [first]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickFolder = async () => {
    const picked = await api.pickFolder(t('chooseNoteFolder'), dir);
    if (picked) {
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

  const save = async () => {
    const name = doc.name ?? noteFileName(doc.title);
    if (!name) return toast.error(t('noteNeedsTitle'));
    try {
      // Chưa có thư mục thì hỏi lúc lưu, rồi nhớ cho repo này.
      const target = dir ?? (await pickFolder());
      if (!target) return;
      await api.notesSave(target, name, doc.content, doc.saved);
      drafts.set(repo, doc.name ?? '', null);
      touched.current = true;
      setDoc({ name, title: name.slice(0, -3), content: doc.content, saved: doc.content });
      toast.success(t('noteSaved', name));
      await reload(target);
    } catch (reason) {
      fail(reason);
    }
  };

  const create = () => {
    touched.current = true;
    setDoc(blank(repo));
  };
  const discard = () => {
    drafts.set(repo, doc.name ?? '', null);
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
        drafts.set(repo, name, null);
        setDoc(blank(repo));
        await reload(dir!);
      },
    });

  const unsaved = new Set(Object.keys(drafts.all(repo)));
  return { dir, files, error, doc, dirty, unsaved, edit, open, create, save, discard, remove, changeFolder };
}

export type Notes = ReturnType<typeof useNotes>;
