import { Button, Grid, Input, Label, Text } from '@/components/common';
import type { useSshKeys } from '@/hooks/useSshKeys';
import { useI18n } from '@/i18n/useI18n';

export function SshKeyForm({ ssh }: { ssh: ReturnType<typeof useSshKeys> }) {
  const { t } = useI18n();
  const fields = [
    ['name', 'keyName', 'text'],
    ['comment', 'keyComment', 'text'],
    ['passphrase', 'keyPassphrase', 'password'],
  ] as const;
  return (
    <Grid as="form" gap={2} className="rounded-lg bg-secondary p-2" onSubmit={ssh.create}>
      {fields.map(([field, label, type]) => (
        <Grid key={field} gap={1}>
          <Label htmlFor={`key-${field}`}>{t(label)}</Label>
          <Input
            id={`key-${field}`}
            type={type}
            autoComplete="off"
            className="h-8 bg-popover text-xs"
            required={field === 'name'}
            pattern={field === 'name' ? '[A-Za-z0-9_][A-Za-z0-9_.\\-]*' : undefined}
            value={ssh.form![field]}
            onChange={(e) => ssh.change({ [field]: e.target.value })}
          />
        </Grid>
      ))}
      <Text size="xs" tone="muted">
        {t('keyHint')}
      </Text>
      <Button id="key-create" type="submit" size="sm" disabled={ssh.busy}>
        {t('createKey')}
      </Button>
    </Grid>
  );
}
