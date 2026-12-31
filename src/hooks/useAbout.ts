import { getVersion } from '@tauri-apps/api/app';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Fail } from './useNotify';

/** Phiên bản app, git và gh đang cài. */
export function useAbout(fail: Fail) {
  const [versions, setVersions] = useState({ app: '', git: '', gh: '' });
  useEffect(() => {
    Promise.all([getVersion(), api.toolVersions()]).then(
      ([app, [git, gh]]) => setVersions({ app, git, gh }),
      fail,
    );
  }, [fail]);
  const openSshFolder = () =>
    api
      .homeDir()
      .then((home) => api.joinPath(home, '.ssh'))
      .then(api.openFolder)
      .catch(fail);
  return { ...versions, openSshFolder, openGitconfig: () => api.openGitconfig().catch(fail) };
}
