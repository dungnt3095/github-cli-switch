import { Globe } from 'lucide-react';
import { Button, Select, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import { useForm } from '@/hooks/useForm';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { Pages } from '@/lib/api';
import { Loading } from './Loading';

type Props = { to: Target; branches: string[]; initial: string; ask: Ask; fail: Fail };

export function PagesSettings({ to, branches, initial, ask, fail }: Props) {
  const { t } = useI18n();
  const section = useAdminSection<Pages | null>(to, { kind: 'pages' }, fail);
  const form = useForm({ branch: initial, path: '/' });
  if (!section.ready) return <Loading failed={section.failed} onRetry={section.reload} />;
  const pages = section.data;
  const disable = () =>
    ask({
      title: t('pagesDisableTitle', to.repo),
      text: t('pagesDisableText'),
      confirm: t('pagesDisable'),
      action: () => section.run({ kind: 'disablePages' }),
    });
  return (
    <SettingsCard icon={Globe} title={t('pagePages')} note={t('pagesNote')}>
      {pages ? (
        <>
          <SettingsRow title={t('openSite')}>
            <Text as="span" size="xs" truncate className="selectable max-w-[70%] font-mono">
              {pages.html_url}
            </Text>
          </SettingsRow>
          {pages.source && (
            <SettingsRow title={t('pagesFolder')}>
              <Text as="span" size="xs" className="font-mono">
                {pages.source.branch} {pages.source.path}
              </Text>
            </SettingsRow>
          )}
          <Button id="pages-off" variant="destructive" size="sm" className="self-start" onClick={disable}>
            {t('pagesDisable')}
          </Button>
        </>
      ) : (
        <>
          <Text size="xs" tone="muted">
            {t('pagesOff')}
          </Text>
          <SettingsRow title={t('branchLabel')}>
            <Select
              id="pages-branch"
              aria-label={t('branchLabel')}
              className="h-8 w-52 text-xs"
              value={form.values.branch}
              options={branches.map((b): [string, string] => [b, b])}
              onChange={(branch) => form.change({ branch })}
            />
          </SettingsRow>
          <SettingsRow title={t('pagesFolder')}>
            <Select
              id="pages-path"
              aria-label={t('pagesFolder')}
              className="h-8 w-52 text-xs"
              value={form.values.path}
              options={[
                ['/', '/'],
                ['/docs', '/docs'],
              ]}
              onChange={(path) => form.change({ path })}
            />
          </SettingsRow>
          <Button
            id="pages-on"
            size="sm"
            className="self-start"
            disabled={section.busy}
            onClick={() => section.run({ kind: 'enablePages', ...form.values })}
          >
            {t('pagesEnable')}
          </Button>
        </>
      )}
    </SettingsCard>
  );
}
