import { ExternalLink, History } from 'lucide-react';
import { Box, Button, Row, Text } from '@/components/common';
import { SettingsCard } from '@/components/settings/SettingsCard';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { api, type Deployment } from '@/lib/api';
import { Loading } from './Loading';

export function EnvHistory({ to, env, fail }: { to: Target; env: string; fail: Fail }) {
  const { t, lang } = useI18n();
  const history = useAdminSection<Deployment[]>(to, { kind: 'deployments', env }, fail);
  return (
    <SettingsCard icon={History} title={t('envHistory')}>
      {!history.ready && <Loading failed={history.failed} onRetry={history.reload} />}
      {history.data?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noDeployments')}
        </Text>
      )}
      {history.data?.map((item) => {
        const log = item.latest?.log_url;
        return (
          <Row key={item.id} gap={2} className="border-t pt-2">
            <Box className="min-w-0 flex-1">
              <Text size="sm" truncate>
                {item.description || item.ref}
              </Text>
              <Text size="xs" tone="muted" truncate>
                {[
                  item.ref,
                  item.sha.slice(0, 7),
                  item.creator?.login,
                  new Date(item.created_at).toLocaleString(lang),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            </Box>
            <Text as="span" size="xs" tone="muted">
              {item.latest?.state}
            </Text>
            {log && (
              <Button
                variant="ghost"
                size="icon-sm"
                title={t('openLog')}
                aria-label={t('openLog')}
                onClick={() => api.open(log).catch(fail)}
              >
                <ExternalLink />
              </Button>
            )}
          </Row>
        );
      })}
    </SettingsCard>
  );
}
