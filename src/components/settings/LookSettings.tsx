import { Palette } from 'lucide-react';
import { Select } from '@/components/common';
import { useTheme } from '@/hooks/useTheme';
import type { Lang } from '@/i18n/dictionaries';
import { useI18n } from '@/i18n/useI18n';
import { SettingsCard, SettingsRow } from './SettingsCard';

export function LookSettings() {
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  return (
    <SettingsCard icon={Palette} title={t('lookTitle')}>
      <SettingsRow title={t('themeTitle')}>
        <Select
          id="pref-theme"
          aria-label={t('themeTitle')}
          className="h-8 w-40"
          value={theme}
          options={[
            ['light', t('themeLight')],
            ['dark', t('themeDark')],
          ]}
          onChange={(value) => value !== theme && toggle()}
        />
      </SettingsRow>
      <SettingsRow title={t('language')}>
        <Select
          id="pref-lang"
          aria-label={t('language')}
          className="h-8 w-40"
          value={lang}
          options={[
            ['vi', 'Tiếng Việt'],
            ['en', 'English'],
          ]}
          onChange={(value) => setLang(value as Lang)}
        />
      </SettingsRow>
    </SettingsCard>
  );
}
