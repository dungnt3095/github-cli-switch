import { GitBranch, Link2 } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';
import { chip } from './chip';

export function StatusBar({ state }: { state: State | null }) {
  const { t } = useI18n();
  if (!state) return <span className={chip}>{t('loading')}</span>;
  const active = state.accounts.find((a) => a.active)?.login;
  const profile = active ? state.profiles[active] : undefined;
  const mismatch = profile && (profile.name !== state.git.name || profile.email !== state.git.email);
  return (
    <div className="flex flex-wrap gap-2.5">
      <span className={chip}>
        <GitBranch />
        gh: <b>{active || t('notLoggedIn')}</b>
      </span>
      <span className={chip}>
        <Link2 />
        git: <b>{state.git.name || `(${t('empty')})`}</b>
        {` <${state.git.email || t('empty')}>`}
      </span>
      {mismatch && <span className={`${chip} text-amber-200`}>{t('mismatch')}</span>}
    </div>
  );
}
