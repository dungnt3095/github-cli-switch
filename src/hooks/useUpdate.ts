import { useEffect, useState } from 'react';
import { api, type Update } from '@/lib/api';

export function useUpdate() {
  const [update, setUpdate] = useState<Update | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    // Mất mạng hay GitHub lỗi thì bỏ qua, không khoá app.
    api
      .updateCheck()
      .then(setUpdate)
      .catch(() => {});
  }, []);

  const install = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.updateInstall();
    } catch (reason) {
      setError(reason);
      setBusy(false);
    }
  };
  const openPage = () => {
    if (update) api.open(update.url).catch(setError);
  };

  return { update, busy, error, install, openPage, fail: setError };
}
