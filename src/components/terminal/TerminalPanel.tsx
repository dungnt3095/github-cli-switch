import { cn } from 'cn';
import { X } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { hidePanel, terminalStore } from '@/lib/terminal/store';
import { TerminalHost } from './TerminalHost';
import { TerminalTabs } from './TerminalTabs';
import { useTerminalHeight } from './useTerminalHeight';

const action = 'shrink-0 rounded-md border border-white/25 px-2.5 py-0.5 hover:border-white/70';

export function TerminalPanel({ fail }: { fail: Fail }) {
  const { t } = useI18n();
  const { open, current, tabs, login } = useSyncExternalStore(terminalStore.subscribe, terminalStore.get);
  const { height, handle } = useTerminalHeight();
  const tab = tabs.find((item) => item.id === current) ?? tabs[0];

  return (
    // Luôn nằm trong DOM để xterm giữ nội dung; chỉ ẩn khi đóng. Ẩn khung không dừng tiến trình.
    <div
      style={{ height }}
      className={cn(
        'fixed inset-x-2 bottom-2 z-40 flex flex-col overflow-hidden rounded-xl bg-[#16122f] shadow-2xl',
        !open && 'hidden',
      )}
    >
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="horizontal"
        aria-label={t('resizeTerminal')}
        title={t('resizeTerminal')}
        {...handle}
        className="grid h-2.5 shrink-0 cursor-ns-resize touch-none place-items-center bg-[#2e2566]"
      >
        <span className="h-1 w-12 rounded-full bg-white/35" />
      </div>
      <div className="flex items-center gap-2.5 bg-[#2e2566] px-2.5 pb-1.5 text-white">
        <TerminalTabs tabs={tabs} current={current} />
        <code className="min-w-0 flex-1 truncate">{tab.title}</code>
        {tab.status && (
          <span
            className={cn(
              'shrink-0',
              tab.tone === 'ok' && 'text-emerald-300',
              tab.tone === 'bad' && 'text-rose-300',
            )}
          >
            {t(...tab.status)}
          </span>
        )}
        {tab.id === 'gh' && tab.busy && login && (
          <button className={action} onClick={() => api.open('https://github.com/login/device').catch(fail)}>
            {t('externalBrowser')}
          </button>
        )}
        {tab.busy && (
          <button className={action} onClick={() => api.runStop(tab.id).catch(fail)}>
            {t('stop')}
          </button>
        )}
        <button className={action} title={t('hide')} aria-label={t('hide')} onClick={hidePanel}>
          <X className="my-0.5 size-4" />
        </button>
      </div>
      {tabs.map((item) => (
        <TerminalHost key={item.id} id={item.id} visible={open && item.id === current} />
      ))}
    </div>
  );
}
