import { Box, Button, Heading, Row, Text } from '@/components/common';
import { RefreshCw } from 'lucide-react';
import { useGhList } from '@/hooks/useGhList';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import type { GhKind } from '@/lib/api';
import { GhRow } from './GhRow';

const titles = {
  pulls: 'navPulls',
  issues: 'navIssues',
  actions: 'navActions',
  releases: 'navReleases',
  myPulls: 'myPullsTitle',
  myIssues: 'myIssuesTitle',
} as const;

type Props = { kind: GhKind; repo: string; login: string };

export function GhList(props: Props) {
  const list = useGhList(props.kind, props.repo, props.login);
  return <GhListContent {...props} {...list} />;
}

export function GhListContent({
  kind,
  repo,
  login,
  items,
  error,
  reload,
}: Props & ReturnType<typeof useGhList>) {
  const { t } = useI18n();
  return (
    <>
      <Row justify="between" className="shrink-0">
        <Heading>
          {t(titles[kind])} {items && `(${items.length})`}
        </Heading>
        <Button variant="outline" size="xs" onClick={reload}>
          <RefreshCw />
          {t('reload')}
        </Button>
      </Row>
      {error !== undefined && (
        <Text tone="danger" className="selectable">
          {errorText(t, error)}
        </Text>
      )}
      {!items && error === undefined && <Text tone="muted">{t('loading')}</Text>}
      {items?.length === 0 && <Text tone="muted">{t('noResults')}</Text>}
      <Box as="ul" className="min-h-0 flex-1 overflow-y-auto">
        {items?.map((item) => (
          <GhRow key={item.url} kind={kind} item={item} repo={repo} login={login} />
        ))}
      </Box>
    </>
  );
}
