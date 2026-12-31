import { useState } from 'react';
import { Col, Row, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { useRepoAdmin, type AdminProps } from '@/hooks/useRepoAdmin';
import type { Command } from '@/hooks/useRunner';
import { useI18n } from '@/i18n/useI18n';
import type { Profile } from '@/lib/api';
import { AdminNav } from './AdminNav';
import { AdminPage } from './AdminPage';
import type { Page } from './pages';
import { roles } from './roles';

export type RepoAdminProps = AdminProps & {
  folder: string | null;
  profile?: Profile;
  active: boolean;
  onGone: () => void;
  onRun: (command: Command) => void;
  ask: Ask;
};

export function RepoAdmin(props: RepoAdminProps) {
  const { t } = useI18n();
  const admin = useRepoAdmin(props);
  const [page, setPage] = useState<Page>('general');
  return (
    <Row align="start" gap={3} className="min-h-0 flex-1">
      <Col className="max-h-full min-h-0 self-stretch">
        <AdminNav page={page} onPage={setPage} />
      </Col>
      <Col gap={2} className="min-h-0 min-w-0 flex-1 self-stretch overflow-y-auto">
        {admin.data && (
          <Text size="xs" tone="muted">
            {t('adminAs', props.login, t(roles[admin.data.role][0]))}
          </Text>
        )}
        <AdminPage {...props} key={page} page={page} admin={admin} />
      </Col>
    </Row>
  );
}
