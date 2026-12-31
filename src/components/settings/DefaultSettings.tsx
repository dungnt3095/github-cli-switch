import { Zap } from 'lucide-react';
import { Select, Switch } from '@/components/common';
import { usePrefs } from '@/hooks/usePrefs';
import { useI18n } from '@/i18n/useI18n';
import { SettingsCard, SettingsRow } from './SettingsCard';

const toggles = [
  ['pullRebase', 'prefRebase', 'prefRebaseNote'],
  ['stashOnSwitch', 'prefStash', 'prefStashNote'],
  ['confirmPush', 'prefConfirmPush', 'prefConfirmPushNote'],
] as const;

export function DefaultSettings() {
  const { t } = useI18n();
  const prefs = usePrefs();
  return (
    <SettingsCard icon={Zap} title={t('defaultsTitle')} note={t('defaultsNote')}>
      {toggles.map(([key, title, note]) => (
        <SettingsRow key={key} title={t(title)} note={t(note)}>
          <Switch
            id={`pref-${key}`}
            label={t(title)}
            checked={prefs[key]}
            onChange={(on) => prefs.change({ [key]: on })}
          />
        </SettingsRow>
      ))}
      <SettingsRow title={t('prefFetch')} note={t('prefFetchNote')}>
        <Select
          id="pref-fetch"
          aria-label={t('prefFetch')}
          className="h-8 w-32"
          value={String(prefs.fetchMinutes)}
          options={[
            ['0', t('off')],
            ...[5, 15, 30].map((m): [string, string] => [String(m), t('minutes', m)]),
          ]}
          onChange={(value) => prefs.change({ fetchMinutes: Number(value) })}
        />
      </SettingsRow>
    </SettingsCard>
  );
}
