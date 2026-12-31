import { Copy, ExternalLink, KeyRound, Plus, Trash2 } from 'lucide-react';
import { Box, Button, Row, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import type { Fail } from '@/hooks/useNotify';
import { useSshKeys } from '@/hooks/useSshKeys';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { SettingsCard } from './SettingsCard';
import { SshKeyForm } from './SshKeyForm';

type Props = { ask: Ask; onCopy: (text: string) => void; fail: Fail };

export function SshSettings({ ask, onCopy, fail }: Props) {
  const { t } = useI18n();
  const ssh = useSshKeys(ask, fail);
  return (
    <SettingsCard
      icon={KeyRound}
      title={t('sshTitle')}
      note={t('sshNote')}
      action={
        <Button id="add-key" size="sm" onClick={ssh.toggleForm}>
          <Plus />
          {t('newKey')}
        </Button>
      }
    >
      {ssh.form && <SshKeyForm ssh={ssh} />}
      {ssh.keys?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noKeys')}
        </Text>
      )}
      {ssh.keys?.map((key) => (
        <Row key={key.name} gap={2} className="border-t pt-2">
          <Box className="min-w-0 flex-1">
            <Text size="sm" weight="semibold" truncate>
              {key.name}
            </Text>
            <Text size="xs" tone="muted" truncate className="selectable font-mono" title={key.fingerprint}>
              {key.fingerprint}
            </Text>
            {key.hosts.length > 0 && (
              <Text size="xs" className="text-primary">
                {t('keyHosts', key.hosts.join(', '))}
              </Text>
            )}
          </Box>
          <Button variant="outline" size="sm" onClick={() => onCopy(key.publicKey)}>
            <Copy />
            {t('copyPublicKey')}
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            title={t('drop')}
            aria-label={t('drop')}
            onClick={() => ssh.remove(key.name)}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </Row>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => api.open('https://github.com/settings/keys').catch(fail)}
      >
        <ExternalLink />
        {t('githubKeys')}
      </Button>
    </SettingsCard>
  );
}
