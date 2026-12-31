import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import type { Fail } from './useNotify';

/** Mở hộp thoại chọn thư mục. */
export function useFolderPicker(value: string, onChange: (dir: string) => void, fail: Fail) {
  const { t } = useI18n();
  return () =>
    api
      .pickFolder(t('chooseFolder'), value || null)
      .then((dir) => {
        if (dir) onChange(dir);
      })
      .catch(fail);
}
