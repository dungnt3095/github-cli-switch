import { useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { setTerminalErrorHandler } from '@/lib/terminal/store';

export function useNotify() {
  const { t } = useI18n();
  const fail = useCallback(
    (error: unknown) => {
      toast.error(errorText(t, error), { duration: 8000 });
    },
    [t],
  );
  useEffect(() => setTerminalErrorHandler(fail), [fail]);
  const copy = useCallback(
    (text: string) =>
      api
        .copy(text)
        .then(() => {
          toast.success(t('copied'));
        })
        .catch(fail),
    [t, fail],
  );
  return { fail, copy };
}

export type Fail = ReturnType<typeof useNotify>['fail'];
