import { ArrowLeftRight, RefreshCw, SquareTerminal } from 'lucide-react';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';
import { chipButton } from './chip';
import { HeaderArt } from './HeaderArt';
import { LanguageMenu } from './LanguageMenu';
import { StatusBar } from './StatusBar';
import { WindowButtons } from './WindowButtons';

type Props = { state: State | null; onReload: () => void; onTerminal: () => void; fail: Fail };

export function Header({ state, onReload, onTerminal, fail }: Props) {
  const { t } = useI18n();
  return (
    <header className="relative shrink-0 bg-linear-to-r from-[#1d1843] via-[#2e2566] to-[#4a389c] px-4 py-3 text-white">
      <HeaderArt />
      <div className="relative flex items-center gap-3.5" data-tauri-drag-region>
        <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-[#7c5cf0] to-[#5236b8]">
          <ArrowLeftRight className="size-6" />
        </span>
        <div className="flex-1" data-tauri-drag-region>
          <h1 className="text-[17px] font-bold" data-tauri-drag-region>
            GitHub CLI Switch
          </h1>
          <p className="text-xs opacity-80" data-tauri-drag-region>
            {t('subtitle')}
          </p>
        </div>
        <WindowButtons fail={fail} />
      </div>
      <div className="relative mt-3 flex items-start justify-between gap-2.5">
        <StatusBar state={state} />
        <div className="flex gap-2">
          <LanguageMenu />
          <button className={chipButton} onClick={onTerminal}>
            <SquareTerminal />
            {t('terminal')}
          </button>
          <button className={chipButton} onClick={onReload}>
            <RefreshCw />
            {t('reload')}
          </button>
        </div>
      </div>
    </header>
  );
}
