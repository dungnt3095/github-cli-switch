import type { FormEvent } from 'react';
import { Button, Grid, Input, Row, Select } from '@/components/common';
import type { useAdminSection } from '@/hooks/useAdminSection';
import { useForm } from '@/hooks/useForm';
import { useI18n } from '@/i18n/useI18n';
import type { Hook } from '@/lib/api';

export function HookForm({ hooks }: { hooks: ReturnType<typeof useAdminSection<Hook[]>> }) {
  const { t } = useI18n();
  const form = useForm({ url: '', secret: '', events: 'push' });
  const { url, secret, events } = form.values;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const change = { kind: 'addHook' as const, url: url.trim(), secret, allEvents: events === 'all' };
    if (await hooks.run(change)) form.reset();
  };
  return (
    <Grid as="form" gap={2} className="rounded-lg bg-secondary p-2" onSubmit={submit}>
      {(
        [
          ['url', 'hookUrlLabel', 'url'],
          ['secret', 'hookSecretLabel', 'password'],
        ] as const
      ).map(([field, label, type]) => (
        <Input
          key={field}
          id={`hook-${field}`}
          type={type}
          autoComplete="off"
          aria-label={t(label)}
          placeholder={t(label)}
          className="h-8 bg-popover text-xs"
          value={form.values[field]}
          onChange={(e) => form.change({ [field]: e.target.value })}
        />
      ))}
      <Row gap={2} justify="between">
        <Select
          id="hook-events"
          aria-label={t('hookAll')}
          className="h-8 w-52 text-xs"
          value={events}
          options={[
            ['push', t('hookPush')],
            ['all', t('hookAll')],
          ]}
          onChange={(next) => form.change({ events: next })}
        />
        <Button type="submit" size="sm" disabled={hooks.busy || !url.trim()}>
          {t('addHook')}
        </Button>
      </Row>
    </Grid>
  );
}
