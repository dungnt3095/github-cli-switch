import { Code2, Copy, Trash2 } from 'lucide-react';
import { Box, Button, Grid, Input, Row, Text, TextArea } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsCard } from '@/components/settings/SettingsCard';
import { useSnippets } from '@/hooks/useSnippets';
import { useI18n } from '@/i18n/useI18n';

export function Snippets({ ask, onCopy }: { ask: Ask; onCopy: (text: string) => void }) {
  const { t } = useI18n();
  const s = useSnippets(ask);
  return (
    <SettingsCard icon={Code2} title={t('navSnippets')} note={t('snippetsNote')}>
      <Grid as="form" gap={2} className="rounded-lg bg-secondary p-2" onSubmit={s.add}>
        <Input
          id="snippet-name"
          aria-label={t('snippetName')}
          placeholder={t('snippetName')}
          className="h-8 bg-popover text-xs"
          value={s.draft.name}
          onChange={(e) => s.change({ name: e.target.value })}
        />
        <TextArea
          id="snippet-text"
          aria-label={t('snippetText')}
          placeholder={t('snippetText')}
          rows={3}
          spellCheck={false}
          className="selectable w-full rounded-md border bg-popover p-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          value={s.draft.text}
          onChange={(e) => s.change({ text: e.target.value })}
        />
        <Button id="snippet-add" type="submit" size="sm" className="justify-self-start" disabled={!s.ready}>
          {t('addSnippet')}
        </Button>
      </Grid>
      {s.list.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noSnippets')}
        </Text>
      )}
      {s.list.map((item, index) => (
        <Row key={`${index} ${item.name}`} gap={2} align="start" className="border-t pt-2">
          <Box className="min-w-0 flex-1">
            <Text size="sm" weight="semibold" truncate>
              {item.name}
            </Text>
            <Text size="xs" tone="muted" className="selectable font-mono wrap-anywhere whitespace-pre-wrap">
              {item.text}
            </Text>
          </Box>
          <Button variant="outline" size="sm" onClick={() => onCopy(item.text)}>
            <Copy />
            {t('copySnippet')}
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            title={t('drop')}
            aria-label={t('drop')}
            onClick={() => s.remove(index)}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </Row>
      ))}
    </SettingsCard>
  );
}
