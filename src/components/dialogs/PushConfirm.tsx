import { useSyncExternalStore } from 'react';
import { useI18n } from '@/i18n/useI18n';
import { pushRequest } from '@/lib/confirmPush';
import { ConfirmDialog } from './ConfirmDialog';

export function PushConfirm() {
  const { t } = useI18n();
  const request = useSyncExternalStore(pushRequest.subscribe, pushRequest.get);
  if (!request) return null;
  return (
    <ConfirmDialog
      request={{
        title: t('pushTitle', request.plan.destination),
        text: t('pushText', request.login, request.plan.branch, request.repo, request.plan.destination),
        confirm: t('push'),
        tone: 'primary',
        warnings: request.plan.protected ? [t('pushProtected')] : [],
        action: async () => {},
      }}
      onClose={() => request.answer(false)}
      onConfirm={() => request.answer(true)}
    />
  );
}
