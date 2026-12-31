import { useTheme } from '@/hooks/useTheme';
import { Box, Grid, Heading, PlainButton, Row, Text } from '@/components/common';
import { ArrowLeftRight, RefreshCw, Search, Settings, Moon, Sun } from 'lucide-react';
import { LanguageMenu } from '@/components/header/LanguageMenu';
import { WindowButtons } from '@/components/header/WindowButtons';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';

type Props = { onSearch: () => void; onReload: () => void; onSettings: () => void; fail: Fail };

const button = 'flex items-center gap-1.5 rounded-lg p-1.5 hover:bg-white/15 [&>svg]:size-4';

export function TitleBar({ onSearch, onReload, onSettings, fail }: Props) {
  const { t } = useI18n();
  const theme = useTheme();
  const themeLabel = t(theme.theme === 'dark' ? 'themeLight' : 'themeDark');
  return (
    <Row as="header" gap={3} data-tauri-drag-region className="shrink-0 bg-[#1d1843] px-3 py-2 text-white">
      <Grid
        as="span"
        className="size-8 shrink-0 place-items-center rounded-lg bg-linear-to-br from-[#7c5cf0] to-[#5236b8]"
      >
        <ArrowLeftRight className="size-4" />
      </Grid>
      <Box data-tauri-drag-region className="min-w-0 flex-1">
        <Heading as="h1" truncate data-tauri-drag-region>
          GitHub CLI Switch
        </Heading>
        <Text truncate size="small" data-tauri-drag-region className="opacity-70">
          {t('subtitle')}
        </Text>
      </Box>
      <PlainButton
        id="search"
        className="flex w-72 max-w-[30%] items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-left"
        onClick={onSearch}
      >
        <Search className="size-4 shrink-0" />
        <Text as="span" truncate className="flex-1 opacity-70">
          {t('searchAll')}
        </Text>
        <Text as="kbd" className="rounded bg-white/15 px-1 text-[10px]">
          Ctrl K
        </Text>
      </PlainButton>
      <Row justify="end" gap={1} className="flex-1">
        <LanguageMenu />
        <PlainButton
          id="theme"
          className={button}
          title={themeLabel}
          aria-label={themeLabel}
          onClick={theme.toggle}
        >
          {theme.theme === 'dark' ? <Sun /> : <Moon />}
        </PlainButton>
        <PlainButton className={button} title={t('reload')} aria-label={t('reload')} onClick={onReload}>
          <RefreshCw />
        </PlainButton>
        <PlainButton
          id="settings"
          className={button}
          title={t('settings')}
          aria-label={t('settings')}
          onClick={onSettings}
        >
          <Settings />
        </PlainButton>
        <WindowButtons fail={fail} />
      </Row>
    </Row>
  );
}
