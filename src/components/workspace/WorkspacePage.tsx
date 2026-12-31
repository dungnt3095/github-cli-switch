import { Button, Col, Row, Select, Text } from '@/components/common';
import { GhListContent } from '@/components/gh/GhList';
import type { useAppController } from '@/hooks/useAppController';
import type { useMyCount } from '@/hooks/useMyCount';
import { useI18n } from '@/i18n/useI18n';
import { Snippets } from './Snippets';

const kinds = [
  ['myPulls', 'navPulls'],
  ['myIssues', 'navIssues'],
] as const;

/** Trang của workspace, không gắn với repo nào. */
export function WorkspacePage({
  app,
  mine,
}: {
  app: ReturnType<typeof useAppController>;
  mine: ReturnType<typeof useMyCount>;
}) {
  const { t } = useI18n();
  const { view, selected, state } = app;
  const kind = view.section === 'myPulls' || view.section === 'myIssues' ? view.section : null;
  return (
    <Col gap={2} className="col-span-3 min-h-0 min-w-0 overflow-y-auto rounded-2xl bg-card p-3 shadow-sm">
      {view.section === 'snippets' && <Snippets ask={app.remove.ask} onCopy={app.copy} />}
      {kind && (
        <Row gap={1} className="shrink-0">
          {kinds.map(([id, label]) => (
            <Button
              key={id}
              id={`mine-${id}`}
              size="sm"
              variant={kind === id ? 'default' : 'outline'}
              aria-pressed={kind === id}
              onClick={() => app.change({ section: id })}
            >
              {t(label)}
            </Button>
          ))}
          {!!state?.accounts.length && (
            <Select
              id="mine-account"
              aria-label={t('accountsShort')}
              className="ml-auto h-8 w-48 text-xs"
              value={selected ?? ''}
              options={state.accounts.map((a): [string, string] => [a.login, a.login])}
              onChange={app.accounts.select}
            />
          )}
        </Row>
      )}
      {kind && selected && (
        <GhListContent
          {...mine[kind]}
          reload={mine.reload}
          key={`${kind} ${selected}`}
          kind={kind}
          repo=""
          login={selected}
        />
      )}
      {kind && !selected && (
        <Text size="xs" tone="muted">
          {t('pickAccount')}
        </Text>
      )}
    </Col>
  );
}
