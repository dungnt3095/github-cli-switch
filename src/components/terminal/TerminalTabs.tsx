import { cn } from 'cn';
import { Plus, X } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import { closeShell, openShell } from '@/lib/terminal/shell';
import { showTab, type Tab } from '@/lib/terminal/store';

const folderName = (dir: string) => dir.split(/[\\/]/).filter(Boolean).pop() ?? dir;

export function TerminalTabs({ tabs, current }: { tabs: Tab[]; current: string }) {
  const { t } = useI18n();
  return (
    <div role="tablist" className="flex min-w-0 items-center gap-1 overflow-x-auto">
      {tabs.map((tab) => (
        <span
          key={tab.id}
          className={cn(
            'flex shrink-0 items-center rounded-md',
            tab.id === current ? 'bg-white text-[#2e2566]' : 'bg-white/10',
          )}
        >
          <button
            role="tab"
            aria-selected={tab.id === current}
            title={tab.title || undefined}
            className="max-w-44 truncate px-2.5 py-0.5"
            onClick={() => showTab(tab.id)}
          >
            {tab.kind === 'gh' ? t('tabGh') : folderName(tab.title)}
          </button>
          {tab.kind === 'shell' && (
            <button
              className="pr-1.5"
              title={t('closeTab')}
              aria-label={`${t('closeTab')}: ${tab.title}`}
              onClick={() => closeShell(tab.id)}
            >
              <X className="size-3.5" />
            </button>
          )}
        </span>
      ))}
      <button
        className="rounded-md p-1 hover:bg-white/15"
        title={t('newTerminal')}
        aria-label={t('newTerminal')}
        onClick={() => openShell(null)}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
