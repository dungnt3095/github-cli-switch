import { FileCog, FolderOpen, Info } from 'lucide-react';
import { Button, Row, Text } from '@/components/common';
import { useAbout } from '@/hooks/useAbout';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import { SettingsCard, SettingsRow } from './SettingsCard';

export function AboutSettings({ fail }: { fail: Fail }) {
  const { t } = useI18n();
  const about = useAbout(fail);
  const rows = [
    ['GitHub CLI Switch', about.app],
    ['Git', about.git],
    ['GitHub CLI (gh)', about.gh],
  ];
  return (
    <SettingsCard icon={Info} title={t('aboutTitle')}>
      {rows.map(([name, version]) => (
        <SettingsRow key={name} title={name}>
          <Text as="span" size="xs" tone="muted" className="selectable">
            {version || t('unknown')}
          </Text>
        </SettingsRow>
      ))}
      <Row gap={2} className="border-t pt-2">
        <Button variant="outline" size="sm" onClick={about.openGitconfig}>
          <FileCog />
          {t('openGitconfig')}
        </Button>
        <Button variant="outline" size="sm" onClick={about.openSshFolder}>
          <FolderOpen />
          {t('openSshFolder')}
        </Button>
      </Row>
    </SettingsCard>
  );
}
