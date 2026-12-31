import { useEffect, useState } from 'react';
import { runningStates } from '@/components/gh/states';
import { api, type GhItem, type GhKind } from '@/lib/api';

export function useGhItems(kind: GhKind, repo: string, login: string | null, version: number) {
  // Làm mới thì giữ danh sách cũ trên màn hình cho tới khi có dữ liệu mới.
  const key = [kind, repo, login].join('\n');
  const [found, setFound] = useState<{ key: string; items?: GhItem[]; error?: unknown } | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!login) return;
    let alive = true;
    api
      .ghItems(kind, repo, login)
      .then((items) => alive && setFound({ key, items }))
      .catch((error) => alive && setFound({ key, error }));
    return () => {
      alive = false;
    };
  }, [kind, repo, login, key, version, tick]);

  const current = found?.key === key ? found : null;
  const running = current?.items?.some((item) => runningStates.includes(item.state));
  // Còn lượt đang chạy thì tự cập nhật.
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setTick((n) => n + 1), 8000);
    return () => clearInterval(timer);
  }, [running]);

  return { items: current?.items, error: current?.error };
}
