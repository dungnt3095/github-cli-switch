import { Box, Button, Col, PlainButton, Row, Text } from '@/components/common';
import { cn } from 'cn';
import { Check, ChevronRight, Plus, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { Avatar } from '@/components/Avatar';
import { useI18n } from '@/i18n/useI18n';
import type { Account } from '@/lib/api';

type Props = {
  accounts: Account[];
  selected: string | null;
  onSelect: (login: string) => void;
  onLogin: () => void;
  /** Nút chuyển / sửa, nằm ngay dưới danh sách. */
  children?: ReactNode;
};

export function AccountSwitcher({ accounts, selected, onSelect, onLogin, children }: Props) {
  const { t } = useI18n();
  return (
    <Box as="section" className="shrink-0">
      <Row justify="between" gap={2} className="mb-1.5">
        <Row as="h2" gap={1.5} className="font-bold">
          <User className="size-4" />
          {t('accountsShort')}
        </Row>
        <Button id="add-account" size="xs" title={t('addAccount')} onClick={onLogin}>
          <Plus />
          {t('add')}
        </Button>
      </Row>
      <Col as="ul" gap={1} className="max-h-32 overflow-y-auto">
        {accounts.map((a) => (
          <Box as="li" key={a.login}>
            <PlainButton
              className={cn(
                'account flex w-full items-center gap-2 rounded-lg border bg-popover px-2 py-1 text-left',
                a.login === selected && 'border-ring bg-secondary font-semibold',
              )}
              title={a.active ? t('active') : undefined}
              onClick={() => onSelect(a.login)}
            >
              <Avatar login={a.login} className="size-5 text-[10px]" />
              <Text as="span" truncate className="min-w-0 flex-1">
                {a.login}
              </Text>
              {a.active && <Text as="span" className="size-2 rounded-full bg-emerald-500" />}
              {a.state !== 'success' && (
                <Text as="span" size="tiny" tone="danger">
                  {t('tokenError')}
                </Text>
              )}
              {a.login === selected ? <Check className="size-4" /> : <ChevronRight className="size-4" />}
            </PlainButton>
          </Box>
        ))}
      </Col>
      {children}
    </Box>
  );
}
