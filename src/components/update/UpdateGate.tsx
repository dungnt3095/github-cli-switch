import { Button, Col, Flex, Grid, Heading, Text } from '@/components/common';
import { Download, ExternalLink, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { WindowButtons } from '@/components/header/WindowButtons';
import { useUpdate } from '@/hooks/useUpdate';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';

/** Có bản mới thì chặn app lại cho tới khi cập nhật. Không kiểm tra được thì vẫn cho dùng. */
export function UpdateGate({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { update, busy, error, install, openPage, fail } = useUpdate();
  if (!update) return children;

  return (
    <Col className="h-full bg-linear-to-br from-[#1d1843] via-[#2e2566] to-[#4a389c] text-white">
      <Flex justify="end" data-tauri-drag-region className="p-3">
        <WindowButtons fail={fail} />
      </Flex>
      <Grid as="main" gap={3} className="m-auto max-w-md justify-items-center px-6 pb-16 text-center">
        <Download className="size-12" />
        <Heading as="h1" className="text-xl">
          {t('updateTitle', update.version)}
        </Heading>
        <Text className="opacity-80">{t(update.canInstall ? 'updateText' : 'updateManualText')}</Text>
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
        {error !== null && (
          <Text size="sm" className="selectable text-amber-200">
            {errorText(t, error)}
          </Text>
        )}
      </Grid>
    </Col>
  );
}
