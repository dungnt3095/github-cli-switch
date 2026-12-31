import { Button, Row, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';

/** Đang đọc từ GitHub, hoặc đọc lỗi thì cho thử lại. */
export function Loading({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  const { t } = useI18n();
  if (failed)
    return (
      <Button variant="outline" size="sm" className="self-start" onClick={onRetry}>
        {t('retry')}
      </Button>
    );
  return (
    <Row>
      <Text size="xs" tone="muted">
        {t('loadingAdmin')}
      </Text>
    </Row>
  );
}
