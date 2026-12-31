import { useState, type FormEvent } from 'react';
import type { CreateRequest, NewRepo } from './useCreateRepo';
import { useFolderPreview } from './useFolderPreview';

const folderName = (dir: string) => dir.split(/[\\/]/).filter(Boolean).pop() ?? '';

export function useCreateForm(request: CreateRequest, onCreate: (repo: NewRepo) => void) {
  const [repo, setRepo] = useState<NewRepo>({
    mode: 'new',
    name: '',
    description: '',
    isPublic: false,
    readme: true,
    clone: true,
    folder: request.parent,
    accepted: [],
  });
  const [accepted, setAccepted] = useState(false);
  const change = (patch: Partial<NewRepo>) => setRepo((current) => ({ ...current, ...patch }));
  const fromFolder = repo.mode === 'folder';
  const result = useFolderPreview(fromFolder ? repo.folder : '');
  const preview = result?.preview;
  const ready = Boolean(
    !fromFolder ||
    (preview &&
      !preview.hasRemote &&
      (preview.hasCommits || request.profile) &&
      (!preview.sensitive.length || accepted)),
  );

  const chooseMode = (mode: NewRepo['mode']) =>
    change({ mode, folder: mode === 'new' ? request.parent : '' });
  // Chọn thư mục thì gợi ý tên repo theo tên thư mục.
  const chooseSource = (folder: string) => {
    setAccepted(false);
    change({ folder, name: folderName(folder).replace(/[^A-Za-z0-9_.-]+/g, '-') });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (ready) onCreate({ ...repo, accepted: preview?.sensitive ?? [] });
  };

  return {
    repo,
    change,
    chooseMode,
    chooseSource,
    fromFolder,
    result,
    accepted,
    setAccepted,
    ready,
    submit,
  };
}
