import { getCurrentWindow } from '@tauri-apps/api/window';
import { Minus, Square, X } from 'lucide-react';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';

const style = 'rounded-md p-1.5 hover:bg-white/15';

export function WindowButtons({ fail }: { fail: Fail }) {
  const { t } = useI18n();
  const act = (action: 'minimize' | 'toggleMaximize' | 'close') => () => {
    getCurrentWindow()[action]().catch(fail);
  };
  return (
    <div className="flex gap-1 self-start">
      <button className={style} title={t('minimize')} aria-label={t('minimize')} onClick={act('minimize')}>
        <Minus className="size-4" />
      </button>
      <button
        className={style}
        title={t('maximize')}
        aria-label={t('maximize')}
        onClick={act('toggleMaximize')}
      >
        <Square className="size-3.5" />
      </button>
      <button
        className="rounded-md p-1.5 hover:bg-destructive"
        title={t('close')}
        aria-label={t('close')}
        onClick={act('close')}
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
