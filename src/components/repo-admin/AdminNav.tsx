import { cn } from 'cn';
import { Col, PlainButton, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';
import { pages, type Page } from './pages';

type Props = { page: Page; onPage: (page: Page) => void };

export function AdminNav({ page, onPage }: Props) {
  const { t } = useI18n();
  return (
    <Col as="nav" gap={1} className="min-h-0 w-44 shrink-0 overflow-y-auto border-r pr-2">
      {(Object.keys(pages) as Page[]).map((id) => {
        const [Icon, label, access] = pages[id];
        return (
          <Col key={id}>
            {(id === 'identity' || id === 'general') && (
              <Text size="xs" tone="muted" weight="semibold" className="px-2 pt-2 pb-1">
                {t(access === 'local' ? 'localGroup' : 'githubGroup')}
              </Text>
            )}
            <PlainButton
              id={`page-${id}`}
              aria-current={page === id ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-secondary',
                page === id && 'bg-secondary font-semibold text-primary',
                id === 'danger' && 'mt-2 text-destructive',
              )}
              onClick={() => onPage(id)}
            >
              <Icon className="size-4 shrink-0" />
              <Text as="span" size="xs" truncate>
                {t(label)}
              </Text>
            </PlainButton>
          </Col>
        );
      })}
    </Col>
  );
}
