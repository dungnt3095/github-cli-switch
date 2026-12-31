import { Text } from '@/components/common';
import { ProfileForm } from '@/components/accounts/ProfileForm';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';

type Props = {
  login: string | null;
  state: State | null;
  onClose: () => void;
  onChanged: () => Promise<unknown>;
  onCopy: (text: string) => void;
  onRemove: (login: string) => void;
  fail: Fail;
};

export function SettingsDialog({ login, state, onClose, onRemove, ...form }: Props) {
  const { t } = useI18n();
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('settings')}</DialogTitle>
          <DialogDescription>{t('settingsNote')}</DialogDescription>
        </DialogHeader>
        {state && login ? (
          <ProfileForm
            key={login}
            login={login}
            state={state}
            onRemove={(target) => {
              onClose();
              onRemove(target);
            }}
            {...form}
          />
        ) : (
          <Text tone="muted">{t('notLoggedIn')}</Text>
        )}
      </DialogContent>
    </Dialog>
  );
}
