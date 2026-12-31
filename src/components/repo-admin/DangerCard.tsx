import { TriangleAlert } from 'lucide-react';
import { Button, Input, Row, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useDanger } from '@/hooks/useDanger';
import type { Fail } from '@/hooks/useNotify';
import type { useRepoAdmin } from '@/hooks/useRepoAdmin';
import type { Command } from '@/hooks/useRunner';
import { useI18n } from '@/i18n/useI18n';
import { TypeConfirm } from './TypeConfirm';

const GRANT = 'gh auth refresh -h github.com -s delete_repo';

type Props = {
  admin: ReturnType<typeof useRepoAdmin>;
  archived: boolean;
  login: string;
  active: boolean;
  onGone: () => void;
  onRun: (command: Command) => void;
  ask: Ask;
  fail: Fail;
};

export function DangerCard({ admin, archived, login, active, onGone, onRun, ask, fail }: Props) {
  const { t } = useI18n();
  const { repo } = admin.to;
  const danger = useDanger(admin.to, onGone, fail);
  const archive = () =>
    ask({
      title: t(archived ? 'unarchiveTitle' : 'archiveTitle', repo),
      text: t('archiveNote'),
      confirm: t(archived ? 'unarchiveDo' : 'archiveDo'),
      tone: 'primary',
      action: () => admin.update({ archived: !archived }),
    });
  const transferring = danger.pending === 'transfer';

  return (
    <SettingsCard icon={TriangleAlert} title={t('pageDanger')}>
      <SettingsRow title={t('archiveLabel')} note={t('archiveNote')}>
        <Button id="archive" variant="outline" size="sm" onClick={archive}>
          {t(archived ? 'unarchiveDo' : 'archiveDo')}
        </Button>
      </SettingsRow>
      {!archived && (
        <SettingsRow title={t('transferLabel')} note={t('transferNote')}>
          <Row gap={2}>
            <Input
              id="new-owner"
              aria-label={t('newOwner')}
              placeholder={t('newOwner')}
              className="h-8 w-52 text-xs"
              value={danger.owner}
              onChange={(e) => danger.setOwner(e.target.value)}
            />
            <Button
              id="transfer"
              variant="destructive"
              size="sm"
              disabled={!danger.owner.trim()}
              onClick={() => danger.setPending('transfer')}
            >
              {t('transferDo')}
            </Button>
          </Row>
        </SettingsRow>
      )}
      <SettingsRow title={t('deleteRepoLabel')} note={t('deleteRepoNote')}>
        <Button id="delete-repo" variant="destructive" size="sm" onClick={() => danger.setPending('delete')}>
          {t('deleteDo')}
        </Button>
      </SettingsRow>
      <Row gap={2} className="border-t pt-2">
        <Text size="xs" tone="muted" className="min-w-0 flex-1">
          {t('scopeHint')} {!active && t('scopeSwitch', login)}
        </Text>
        {active && (
          <Button
            id="grant-scope"
            variant="outline"
            size="sm"
            onClick={() => onRun({ cmd: GRANT, desc: t('grantScopeDesc'), danger: false })}
          >
            {t('grantScope')}
          </Button>
        )}
      </Row>
      {danger.pending && (
        <TypeConfirm
          title={transferring ? t('transferTitle', repo, danger.owner.trim()) : t('deleteRepoTitle', repo)}
          text={t(transferring ? 'transferText' : 'deleteRepoText')}
          expect={repo}
          confirm={t(transferring ? 'transferDo' : 'deleteDo')}
          onClose={() => danger.setPending(null)}
          onConfirm={danger.confirm}
        />
      )}
    </SettingsCard>
  );
}
