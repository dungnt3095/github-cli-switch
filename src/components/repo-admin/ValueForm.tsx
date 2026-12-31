import { Button, Grid, Input, Row, Select, TextArea } from '@/components/common';
import type { useActionsConfig } from '@/hooks/useActionsConfig';
import { useI18n } from '@/i18n/useI18n';

export function ValueForm({ config }: { config: ReturnType<typeof useActionsConfig> }) {
  const { t } = useI18n();
  const { draft, change } = config;
  return (
    <Grid as="form" gap={2} className="rounded-lg bg-secondary p-2" onSubmit={config.save}>
      <Row gap={2}>
        <Select
          id="value-kind"
          aria-label={t('kindLabel')}
          className="h-8 w-28 text-xs"
          value={draft.secret ? 'secret' : 'variable'}
          options={[
            ['secret', t('kindSecret')],
            ['variable', t('kindVariable')],
          ]}
          onChange={(kind) => change({ secret: kind === 'secret' })}
        />
        <Input
          id="value-name"
          aria-label={t('valueName')}
          placeholder={t('valueName')}
          autoComplete="off"
          className="h-8 min-w-0 flex-1 bg-popover font-mono text-xs"
          value={draft.name}
          onChange={(e) => change({ name: e.target.value })}
        />
      </Row>
      <TextArea
        id="value-text"
        aria-label={t('valueText')}
        placeholder={t('valueText')}
        rows={3}
        spellCheck={false}
        className="selectable w-full resize-y rounded-md border bg-popover p-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        value={draft.value}
        onChange={(e) => change({ value: e.target.value })}
      />
      <Button
        id="value-save"
        type="submit"
        size="sm"
        className="justify-self-start"
        disabled={config.busy || !draft.name.trim() || !draft.value}
      >
        {t('saveValue')}
      </Button>
    </Grid>
  );
}
