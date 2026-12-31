import { useEffect, useState } from 'react';
import { api, type GhJob } from '@/lib/api';

/** Job của một lượt chạy; đang chạy thì đọc lại mỗi 5 giây. */
export function useRunJobs(repo: string, id: number, login: string, running: boolean) {
  const [found, setFound] = useState<{ jobs?: GhJob[]; error?: unknown }>({});
  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .ghJobs(repo, id, login)
        .then((jobs) => alive && setFound({ jobs }))
        .catch((error) => alive && setFound({ error }));
    load();
    const timer = running ? setInterval(load, 5000) : undefined;
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [repo, id, login, running]);
  return found;
}
