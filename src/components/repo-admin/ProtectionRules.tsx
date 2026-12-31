import { Button, Select, Switch, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsRow } from '@/components/settings/SettingsCard';
import type { useAdminSection } from '@/hooks/useAdminSection';
import { useForm } from '@/hooks/useForm';
import { useI18n } from '@/i18n/useI18n';
import type { Protection } from '@/lib/api';

type Props = { branch: string; rules: ReturnType<typeof useAdminSection<Protection | null>>; ask: Ask };

export function ProtectionRules({ branch, rules, ask }: Props) {
  const { t } = useI18n();
  const data = rules.data;
  const form = useForm({ reviews: 1, enforce: false, required: true });
  const counts = [0, 1, 2, 3, 4, 5, 6].map((n): [string, string] => [
    String(n),
    n ? String(n) : t('notRequired'),
  ]);
  const reviews = data ? (data.required_pull_request_reviews?.required_approving_review_count ?? null) : null;
  const required = data ? Boolean(data.required_pull_request_reviews) : form.values.required;
  const enforce = data ? data.enforce_admins.enabled : form.values.enforce;

  const setReviews = (value: string) => {
    const count = Number(value);
    if (!data) return form.change({ reviews: count });
    rules.run({ kind: 'reviews', branch, count });
  };
  const setRequired = (on: boolean) => {
    if (!data) return form.change({ required: on });
    if (on) return rules.run({ kind: 'reviews', branch, count: 0 });
    ask({
      title: t('disableReviewsTitle', branch),
      text: t('disableReviewsText'),
      confirm: t('disableReviewsDo'),
      action: () => rules.run({ kind: 'disableReviews', branch }),
    });
  };
  const setEnforce = (on: boolean) => {
    if (!data) return form.change({ enforce: on });
    rules.run({ kind: 'enforceAdmins', branch, on });
  };
  const unprotect = () =>
    ask({
      title: t('unprotectTitle', branch),
      text: t('unprotectText'),
      confirm: t('unprotectDo'),
      action: () => rules.run({ kind: 'unprotect', branch }),
    });

  return (
    <fieldset disabled={rules.busy} className="flex min-w-0 flex-col gap-2">
      {!data && (
        <Text size="xs" tone="muted">
          {t('notProtected')}
        </Text>
      )}
      <SettingsRow title={t('requirePr')}>
        <Switch id="require-pr" label={t('requirePr')} checked={required} onChange={setRequired} />
      </SettingsRow>
      {required && (
        <SettingsRow title={t('reviewsLabel')}>
          <Select
            id="reviews"
            aria-label={t('reviewsLabel')}
            className="h-8 w-40 text-xs"
            value={String(data ? (reviews ?? 0) : form.values.reviews)}
            options={counts}
            onChange={setReviews}
          />
        </SettingsRow>
      )}
      <SettingsRow title={t('enforceAdmins')}>
        <Switch id="enforce" label={t('enforceAdmins')} checked={enforce} onChange={setEnforce} />
      </SettingsRow>
      {data && (
        <>
          <SettingsRow title={t('statusChecksLabel')}>
            <Text as="span" size="xs" tone="muted">
              {data.required_status_checks?.contexts.join(', ') || t('none')}
            </Text>
          </SettingsRow>
          <SettingsRow title={t('forcePushLabel')}>
            <Text as="span" size="xs" tone="muted">
              {t(data.allow_force_pushes?.enabled ? 'yes' : 'no')}
            </Text>
          </SettingsRow>
        </>
      )}
      <Button
        id={data ? 'unprotect' : 'protect'}
        variant={data ? 'destructive' : 'default'}
        size="sm"
        className="self-start"
        disabled={rules.busy}
        onClick={
          data
            ? unprotect
            : () =>
                rules.run({
                  kind: 'protect',
                  branch,
                  reviews: required ? form.values.reviews : null,
                  enforceAdmins: form.values.enforce,
                })
        }
      >
        {t(data ? 'unprotectDo' : 'protectDo')}
      </Button>
    </fieldset>
  );
}
