import { Download, ExternalLink, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { WindowButtons } from '@/components/header/WindowButtons';
import { Button } from '@/components/ui/button';
import { useUpdate } from '@/hooks/useUpdate';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';

/** Có bản mới thì chặn app lại cho tới khi cập nhật. Không kiểm tra được thì vẫn cho dùng. */
export function UpdateGate({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { update, busy, error, install, openPage, fail } = useUpdate();
  if (!update) return children;

  return (
    <div className="flex h-full flex-col bg-linear-to-br from-[#1d1843] via-[#2e2566] to-[#4a389c] text-white">
      <div className="flex justify-end p-3" data-tauri-drag-region>
        <WindowButtons fail={fail} />
      </div>
      <main className="m-auto grid max-w-md justify-items-center gap-3 px-6 pb-16 text-center">
        <Download className="size-12" />
        <h1 className="text-xl font-bold">{t('updateTitle', update.version)}</h1>
        <p className="opacity-80">{t(update.canInstall ? 'updateText' : 'updateManualText')}</p>
        {update.canInstall && (
          <Button id="update" size="lg" disabled={busy} onClick={install}>
            {busy ? <Loader2 className="animate-spin" /> : <Download />}
            {t(busy ? 'updating' : 'updateNow')}
          </Button>
        )}
        {(!update.canInstall || error !== null) && (
          <Button variant="secondary" onClick={openPage}>
            <ExternalLink />
            {t('updatePage')}
          </Button>
        )}
        {error !== null && <p className="selectable text-sm text-amber-200">{errorText(t, error)}</p>}
      </main>
    </div>
  );
}
