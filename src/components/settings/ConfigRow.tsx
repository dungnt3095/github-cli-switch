import { Check } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { Box, Button, Input, Row, Select, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';
import type { ConfigEntry } from '@/lib/api';

const choices: Record<string, string[]> = {
  'pull.rebase': ['true', 'false', 'merges', 'interactive'],
  'core.autocrlf': ['true', 'false', 'input'],
};

type Props = { entry: ConfigEntry; onSave: (key: string, value: string) => void };

export function ConfigRow({ entry: { key, value }, onSave }: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState(value);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave(key, draft);
  };
  return (
    <Row as="form" gap={2} className="border-t pt-2" onSubmit={submit}>
      <Text as="span" size="xs" className="w-36 shrink-0 font-mono">
        {key}
      </Text>
      {choices[key] ? (
        <Select
          id={`config-${key}`}
          aria-label={key}
          className="h-7 min-w-0 flex-1 text-xs"
          value={value}
          options={[['', t('notSet')], ...choices[key].map((v): [string, string] => [v, v])]}
          onChange={(next) => onSave(key, next)}
        />
      ) : (
        <Input
          id={`config-${key}`}
          aria-label={key}
          className="h-7 min-w-0 flex-1 text-xs"
          value={draft}
          placeholder={t('notSet')}
          onChange={(e) => setDraft(e.target.value)}
        />
      )}
      {/* Giữ chỗ để các ô thẳng hàng. */}
      <Box className="w-6 shrink-0">
        {!choices[key] && draft !== value && (
          <Button type="submit" size="icon-xs" title={t('saveOnly')} aria-label={t('saveOnly')}>
            <Check />
          </Button>
        )}
      </Box>
    </Row>
  );
}
