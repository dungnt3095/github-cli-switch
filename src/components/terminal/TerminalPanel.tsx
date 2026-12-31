import { useTerminalPanel } from '@/hooks/useTerminalPanel';
import { Col, Grid, PlainButton, Row, Text } from '@/components/common';
import { cn } from 'cn';
import { ChevronUp, Minus, X } from 'lucide-react';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { TerminalHost } from './TerminalHost';
import { TerminalTabs } from './TerminalTabs';
import { useTerminalHeight } from './useTerminalHeight';

const action = 'shrink-0 rounded-md border border-white/25 px-2.5 py-0.5 hover:border-white/70';

export function TerminalPanel({ fail }: { fail: Fail }) {
  const { t } = useI18n();
  const terminal = useTerminalPanel(fail);
  const { open, collapsed, current, tabs, login, tab } = terminal;
  const { height, handle } = useTerminalHeight();
  const toggleLabel = t(collapsed ? 'expandTerminal' : 'collapseTerminal');

  return (
    // Luôn nằm trong DOM để xterm giữ nội dung; chỉ ẩn khi đóng. Ẩn khung không dừng tiến trình.
    <Col
      style={{ height: collapsed ? undefined : height }}
      // Thu gọn thì thanh nằm trong bố cục, không che nội dung phía trên.
      className={cn(
        'z-40 overflow-hidden rounded-xl bg-[#16122f] shadow-2xl',
        collapsed ? 'mx-2 mb-2 shrink-0' : 'fixed inset-x-2 bottom-2',
        !open && 'hidden',
      )}
    >
      <Grid
        role="separator"
        tabIndex={0}
        aria-orientation="horizontal"
        aria-label={t('resizeTerminal')}
        title={t('resizeTerminal')}
        {...handle}
        className={cn(
          'h-2.5 shrink-0 cursor-ns-resize touch-none place-items-center bg-[#2e2566]',
          collapsed && 'hidden',
        )}
      >
        <Text as="span" className="h-1 w-12 rounded-full bg-white/35" />
      </Grid>
      <Row gap={2.5} className={cn('bg-[#2e2566] px-2.5 pb-1.5 text-white', collapsed && 'pt-1.5')}>
        <TerminalTabs tabs={tabs} current={current} />
        <Text as="code" truncate className="min-w-0 flex-1">
          {tab.title}
        </Text>
        {tab.status && (
          <Text
            as="span"
            className={cn(
              'shrink-0',
              tab.tone === 'ok' && 'text-emerald-300',
              tab.tone === 'bad' && 'text-rose-300',
            )}
          >
            {t(...tab.status)}
          </Text>
        )}
        {tab.id === 'gh' && tab.busy && login && (
          <PlainButton className={action} onClick={terminal.openBrowser}>
            {t('externalBrowser')}
          </PlainButton>
        )}
        {tab.busy && (
          <PlainButton className={action} onClick={terminal.stop}>
            {t('stop')}
          </PlainButton>
        )}
        <PlainButton
          id="collapse-terminal"
          className={action}
          title={toggleLabel}
          aria-label={toggleLabel}
          aria-expanded={!collapsed}
          onClick={terminal.toggleCollapsed}
        >
          {collapsed ? <ChevronUp className="my-0.5 size-4" /> : <Minus className="my-0.5 size-4" />}
        </PlainButton>
        <PlainButton className={action} title={t('hide')} aria-label={t('hide')} onClick={terminal.hide}>
          <X className="my-0.5 size-4" />
        </PlainButton>
      </Row>
      {tabs.map((item) => (
        <TerminalHost key={item.id} id={item.id} visible={open && !collapsed && item.id === current} />
      ))}
    </Col>
  );
}
