import { PlainButton, Row } from '@/components/common';
import { cn } from 'cn';
import { Plus, X } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import { closeShell, openShell } from '@/lib/terminal/shell';
import { showTab, type Tab } from '@/lib/terminal/store';

const folderName = (dir: string) => dir.split(/[\\/]/).filter(Boolean).pop() ?? dir;

export function TerminalTabs({ tabs, current }: { tabs: Tab[]; current: string }) {
  const { t } = useI18n();
  return (
    <Row gap={1} role="tablist" className="min-w-0 overflow-x-auto">
      {tabs.map((tab) => (
        <Row
          as="span"
          key={tab.id}
          className={cn(
            'shrink-0 rounded-md',
            tab.id === current ? 'bg-white text-[#2e2566]' : 'bg-white/10',
          )}
        >
          <PlainButton
            role="tab"
            aria-selected={tab.id === current}
            title={tab.title || undefined}
            className="max-w-44 truncate px-2.5 py-0.5"
            onClick={() => showTab(tab.id)}
          >
            {tab.kind === 'gh' ? t('tabGh') : folderName(tab.title)}
          </PlainButton>
          {tab.kind === 'shell' && (
            <PlainButton
              className="pr-1.5"
              title={t('closeTab')}
              aria-label={`${t('closeTab')}: ${tab.title}`}
              onClick={() => closeShell(tab.id)}
            >
              <X className="size-3.5" />
            </PlainButton>
          )}
        </Row>
      ))}
      <PlainButton
        className="rounded-md p-1 hover:bg-white/15"
        title={t('newTerminal')}
        aria-label={t('newTerminal')}
        onClick={() => openShell(null)}
      >
        <Plus className="size-4" />
      </PlainButton>
    </Row>
  );
}
