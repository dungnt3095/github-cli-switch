import { ArrowLeftRight, RefreshCw, Search, Settings } from 'lucide-react';
import { LanguageMenu } from '@/components/header/LanguageMenu';
import { WindowButtons } from '@/components/header/WindowButtons';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';

type Props = { onSearch: () => void; onReload: () => void; onSettings: () => void; fail: Fail };

const button = 'flex items-center gap-1.5 rounded-lg p-1.5 hover:bg-white/15 [&>svg]:size-4';

export function TitleBar({ onSearch, onReload, onSettings, fail }: Props) {
  const { t } = useI18n();
  return (
    <header
      className="flex shrink-0 items-center gap-3 bg-[#1d1843] px-3 py-2 text-white"
      data-tauri-drag-region
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-linear-to-br from-[#7c5cf0] to-[#5236b8]">
        <ArrowLeftRight className="size-4" />
      </span>
      <div className="min-w-0 flex-1" data-tauri-drag-region>
        <h1 className="truncate font-bold" data-tauri-drag-region>
          GitHub CLI Switch
        </h1>
        <p className="truncate text-[11px] opacity-70" data-tauri-drag-region>
          {t('subtitle')}
        </p>
      </div>
      <button
        id="search"
        className="flex w-72 max-w-[30%] items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-left"
        onClick={onSearch}
      >
        <Search className="size-4 shrink-0" />
        <span className="flex-1 truncate opacity-70">{t('searchAll')}</span>
        <kbd className="rounded bg-white/15 px-1 text-[10px]">Ctrl K</kbd>
      </button>
      <div className="flex flex-1 items-center justify-end gap-1">
        <LanguageMenu />
        <button className={button} title={t('reload')} aria-label={t('reload')} onClick={onReload}>
          <RefreshCw />
        </button>
        <button
          id="settings"
          className={button}
          title={t('settings')}
          aria-label={t('settings')}
          onClick={onSettings}
        >
          <Settings />
        </button>
        <WindowButtons fail={fail} />
      </div>
    </header>
  );
}
