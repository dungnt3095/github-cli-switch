import { Col, Text } from '@/components/common';
import { GhList } from '@/components/gh/GhList';
import type { useAppController } from '@/hooks/useAppController';
import { useI18n } from '@/i18n/useI18n';
import { Snippets } from './Snippets';

/** Trang của workspace, không gắn với repo nào. */
export function WorkspacePage({ app }: { app: ReturnType<typeof useAppController> }) {
  const { t } = useI18n();
  const { view, selected } = app;
  const kind = view.section === 'myPulls' || view.section === 'myIssues' ? view.section : null;
  return (
    <Col gap={2} className="col-span-3 min-h-0 min-w-0 overflow-y-auto rounded-2xl bg-card p-3 shadow-sm">
      {view.section === 'snippets' && <Snippets ask={app.remove.ask} onCopy={app.copy} />}
      {kind && selected && <GhList key={`${kind} ${selected}`} kind={kind} repo="" login={selected} />}
      {kind && !selected && (
        <Text size="xs" tone="muted">
          {t('pickAccount')}
        </Text>
      )}
    </Col>
  );
}
