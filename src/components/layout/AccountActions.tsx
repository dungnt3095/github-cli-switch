import { useAccountSwitch } from '@/hooks/useAccountSwitch';
import { Button, Flex, Text } from '@/components/common';
import { ArrowLeftRight, Pencil } from 'lucide-react';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';

type Props = {
  login: string;
  state: State;
  onEdit: () => void;
  onChanged: () => Promise<unknown>;
  fail: Fail;
};

/** Nút chuyển sang tài khoản đang chọn, và mở phần sửa user.name / email. */
export function AccountActions({ login, state, onEdit, onChanged, fail }: Props) {
  const { t } = useI18n();
  const { busy, needsSwitch, swap } = useAccountSwitch({ login, state, onEdit, onChanged, fail });

  return (
    <Flex gap={1} className="mt-1.5">
      {needsSwitch && (
        <Button id="switch" size="sm" className="min-w-0 flex-1" disabled={busy} onClick={swap}>
          <ArrowLeftRight />
          <Text as="span" truncate>
            {t('switchAccount')}
          </Text>
        </Button>
      )}
      <Button
        id="edit-profile"
        variant="outline"
        size="sm"
        className={needsSwitch ? '' : 'w-full'}
        title={t('editProfile')}
        aria-label={t('editProfile')}
        onClick={onEdit}
      >
        <Pencil />
        {!needsSwitch && t('editProfile')}
      </Button>
    </Flex>
  );
}
