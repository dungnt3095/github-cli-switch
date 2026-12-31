import { Text } from '@/components/common';
import type { useRepoAdmin } from '@/hooks/useRepoAdmin';
import { useI18n } from '@/i18n/useI18n';
import { ActionsSettings } from './ActionsSettings';
import { DangerCard } from './DangerCard';
import { DeployKeys } from './DeployKeys';
import { Environments } from './Environments';
import { GeneralCard } from './GeneralCard';
import { LocalIdentity } from './LocalIdentity';
import { Loading } from './Loading';
import { allowed, pages, type Page } from './pages';
import { PagesSettings } from './PagesSettings';
import { PeopleCard } from './PeopleCard';
import { Protection } from './Protection';
import { Remotes } from './Remotes';
import type { RepoAdminProps } from './RepoAdmin';
import { SecuritySettings } from './SecuritySettings';
import { TeamsCard } from './TeamsCard';
import { ValuesCard } from './ValuesCard';
import { Webhooks } from './Webhooks';

type Props = RepoAdminProps & { page: Page; admin: ReturnType<typeof useRepoAdmin> };

function Note({ text }: { text: string }) {
  return (
    <Text
      size="xs"
      className="rounded-lg bg-amber-100 p-2 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"
    >
      {text}
    </Text>
  );
}

export function AdminPage({ page, admin, ...props }: Props) {
  const { t } = useI18n();
  const { folder, ask, fail, login } = props;
  const access = pages[page][2];
  if (access === 'local') {
    if (!folder) return <Note text={t('needCloneAdmin')} />;
    return page === 'identity' ? (
      <LocalIdentity folder={folder} login={login} profile={props.profile} fail={fail} />
    ) : (
      <Remotes folder={folder} fail={fail} />
    );
  }
  const info = admin.data;
  if (!info) return <Loading failed={admin.failed} onRetry={admin.reload} />;
  if (!allowed(access, info.role)) return <Note text={t(access === 'write' ? 'needWrite' : 'needAdmin')} />;
  if (page === 'danger') return <DangerCard {...props} admin={admin} archived={info.fields.archived} />;
  if (info.fields.archived) return <Note text={t('archivedNote')} />;

  const to = admin.to;
  const common = { to, ask, fail };
  switch (page) {
    case 'general':
      return <GeneralCard admin={admin} info={info} repo={to.repo} ask={ask} />;
    case 'people':
      return (
        <>
          <PeopleCard {...to} organization={info.organization} ask={ask} fail={fail} />
          {info.organization && <TeamsCard to={to} fail={fail} />}
        </>
      );
    case 'protection':
      return <Protection {...common} branches={info.branches} initial={info.fields.default_branch} />;
    case 'environments':
      return <Environments {...common} />;
    case 'secrets':
      return <ValuesCard {...to} ask={ask} fail={fail} />;
    case 'keys':
      return <DeployKeys {...common} />;
    case 'hooks':
      return <Webhooks {...common} />;
    case 'actions':
      return <ActionsSettings to={to} fail={fail} />;
    case 'pages':
      return <PagesSettings {...common} branches={info.branches} initial={info.fields.default_branch} />;
    default:
      return <SecuritySettings to={to} fail={fail} />;
  }
}
