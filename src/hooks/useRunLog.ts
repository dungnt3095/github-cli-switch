import { useI18n } from '@/i18n/useI18n';
import { runGh } from '@/lib/terminal/gh';

/** Mở log các bước lỗi của một lượt chạy trong terminal. */
export function useRunLog(repo: string, id: number, login: string) {
  const { t } = useI18n();
  return () => {
    const argv = ['gh', 'run', 'view', String(id), '-R', repo, '--log-failed'];
    runGh({ argv, cwd: null, login, loginWindowTitle: t('loginWindow') }).catch(() => {});
  };
}
