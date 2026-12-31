import { getVersion } from '@tauri-apps/api/app';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

/** Số PR và issue đang mở của tài khoản, cùng phiên bản app. Lỗi thì chỉ không hiện số. */
export function useSidebarInfo(login: string | null) {
  const [version, setVersion] = useState('');
  const [counts, setCounts] = useState({ login: '', pulls: 0, issues: 0 });
  useEffect(() => {
    getVersion().then(setVersion, () => {});
  }, []);
  useEffect(() => {
    if (!login) return;
    let alive = true;
    const count = (kind: 'myPulls' | 'myIssues') =>
      api.ghItems(kind, '', login).then(
        (items) => items?.length ?? 0,
        () => 0,
      );
    Promise.all([count('myPulls'), count('myIssues')]).then(
      ([pulls, issues]) => alive && setCounts({ login, pulls, issues }),
    );
    return () => {
      alive = false;
    };
  }, [login]);
  const fresh = counts.login === login;
  return { version, pulls: fresh ? counts.pulls : 0, issues: fresh ? counts.issues : 0 };
}
