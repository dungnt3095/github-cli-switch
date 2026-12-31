import type { FormEvent } from 'react';
import { Button, Grid, Input, Row, Switch, Text, TextArea } from '@/components/common';
import type { useAdminSection } from '@/hooks/useAdminSection';
import { useForm } from '@/hooks/useForm';
import { useI18n } from '@/i18n/useI18n';
import type { DeployKey } from '@/lib/api';

export function DeployKeyForm({ keys }: { keys: ReturnType<typeof useAdminSection<DeployKey[]>> }) {
  const { t } = useI18n();
  const form = useForm({ title: '', key: '', write: false });
  const { title, key, write } = form.values;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await keys.run({ kind: 'addKey', title: title.trim(), key: key.trim(), readOnly: !write }))
      form.reset();
  };
  return (
    <Grid as="form" gap={2} className="rounded-lg bg-secondary p-2" onSubmit={submit}>
      <Input
        id="key-title"
        aria-label={t('keyTitleLabel')}
        placeholder={t('keyTitleLabel')}
        className="h-8 bg-popover text-xs"
        value={title}
        onChange={(e) => form.change({ title: e.target.value })}
      />
      <TextArea
        id="key-public"
        aria-label={t('publicKeyLabel')}
        placeholder={t('publicKeyLabel')}
        rows={3}
        spellCheck={false}
        className="selectable w-full rounded-md border bg-popover p-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        value={key}
        onChange={(e) => form.change({ key: e.target.value })}
      />
      <Row gap={2}>
        <Switch
          id="key-write"
          label={t('readWriteLabel')}
          checked={write}
          onChange={(on) => form.change({ write: on })}
        />
        <Text as="span" size="xs" className="flex-1">
          {t('readWriteLabel')}
        </Text>
        <Button type="submit" size="sm" disabled={keys.busy || !title.trim() || !key.trim()}>
          {t('addDeployKey')}
        </Button>
      </Row>
    </Grid>
  );
}
