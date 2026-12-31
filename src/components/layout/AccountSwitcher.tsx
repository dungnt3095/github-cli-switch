import { Plus } from 'lucide-react';
import { Box, Button, Col, Row, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';
import { AccountRow, type AccountHandlers } from './AccountRow';

type Props = AccountHandlers & { state: State | null; selected: string | null; onLogin: () => void };

export function AccountSwitcher({ state, selected, onLogin, ...handlers }: Props) {
  const { t } = useI18n();
  return (
    <Box as="section" className="shrink-0">
      <Row justify="between" className="mb-1 pl-2">
        <Text as="h2" size="xs" tone="muted" weight="semibold">
          {t('accountsShort')}
        </Text>
        <Button
          id="add-account"
          variant="ghost"
          size="icon-xs"
          title={t('addAccount')}
          aria-label={t('addAccount')}
          onClick={onLogin}
        >
          <Plus />
        </Button>
      </Row>
      <Col as="ul" gap={0.5} className="max-h-48 overflow-y-auto [@media(max-height:720px)]:max-h-28">
        {state?.accounts.map((account) => (
          <Box as="li" key={account.login}>
            <AccountRow account={account} state={state} selected={account.login === selected} {...handlers} />
          </Box>
        ))}
      </Col>
    </Box>
  );
}
