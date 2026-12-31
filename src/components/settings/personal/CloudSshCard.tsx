import { CloudUpload, KeyRound, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Box, Button, Row, Text } from '@/components/common';
import { SettingsCard } from '@/components/settings/SettingsCard';
import { useCloudSsh } from '@/hooks/useCloudSsh';
import { useI18n } from '@/i18n/useI18n';
import { Loading } from '@/components/repo-admin/Loading';
import { GrantScope } from './GrantScope';
import { hasScope, type PersonalProps } from './types';

export function CloudSshCard(props: PersonalProps) {
  const { app, login, scopes } = props;
  const canAdd = hasScope(scopes, 'write:public_key');
  const [showDeleteScope, setShowDeleteScope] = useState(false);
  const canDelete = hasScope(scopes, 'admin:public_key');
  const { t } = useI18n();
  const ssh = useCloudSsh(login, app.remove.ask, app.fail);
  return (
    <SettingsCard icon={KeyRound} title={t('cloudSshTitle')} note={t('cloudSshNote')}>
      {!ssh.keys && <Loading failed={ssh.failed} onRetry={ssh.reload} />}
      {ssh.keys?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noKeys')}
        </Text>
      )}
      {ssh.keys?.map((key) => (
        <Row key={key.id} gap={2} className="border-t pt-2">
          <Box className="min-w-0 flex-1">
            <Text size="sm" truncate>
              {key.title}
            </Text>
            <Text size="xs" tone="muted" truncate className="selectable font-mono">
              {key.key}
            </Text>
          </Box>
          <Button
            disabled={ssh.busy}
            variant="outline"
            size="icon-sm"
            title={t('drop')}
            aria-label={t('drop')}
            onClick={() => (canDelete ? ssh.remove(key) : setShowDeleteScope(true))}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </Row>
      ))}
      {showDeleteScope && !canDelete && !!ssh.keys?.length && (
        <GrantScope {...props} scope="admin:public_key" reason="grantKeyDelete" />
      )}
      {!canAdd && ssh.missing.length > 0 && (
        <GrantScope {...props} scope="write:public_key" reason="grantKeyAdd" />
      )}
      {canAdd &&
        ssh.missing.map((key) => (
          <Row key={key.name} gap={2} className="rounded-lg bg-secondary p-2">
            <Text size="xs" truncate className="min-w-0 flex-1">
              {t('localOnly', key.name)}
            </Text>
            <Button id={`upload-${key.name}`} size="sm" disabled={ssh.busy} onClick={() => ssh.upload(key)}>
              <CloudUpload />
              {t('uploadKey')}
            </Button>
          </Row>
        ))}
    </SettingsCard>
  );
}
