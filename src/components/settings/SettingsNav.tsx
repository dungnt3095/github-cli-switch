import { cn } from 'cn';
import type { ReactNode } from 'react';
import {
  BookMarked,
  CloudCog,
  GitBranch,
  IdCard,
  Info,
  KeyRound,
  Palette,
  Repeat,
  Ticket,
  UserRound,
  Zap,
} from 'lucide-react';
import { Col, Heading, PlainButton, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';

const groups = [
  [
    'groupApp',
    [
      ['look', Palette, 'lookTitle'],
      ['git', GitBranch, 'navGit'],
      ['defaults', Zap, 'defaultsTitle'],
      ['about', Info, 'aboutTitle'],
    ],
  ],
  [
    'groupAccount',
    [
      ['accounts', UserRound, 'pageAccounts'],
      ['profile', IdCard, 'profileTitle'],
      ['tokens', Ticket, 'pageTokens'],
      ['cloudKeys', CloudCog, 'pageCloudKeys'],
      ['ssh', KeyRound, 'sshTitle'],
      ['rules', Repeat, 'pageRules'],
    ],
  ],
] as const;

export type SettingsPage = (typeof groups)[number][1][number][0];

type Props = {
  page: SettingsPage;
  onPage: (page: SettingsPage) => void;
  onRepo?: () => void;
  /** Danh sách tài khoản: các trang tài khoản áp dụng cho mục đang chọn ở đây. */
  children?: ReactNode;
};

const item = 'flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-secondary';

export function SettingsNav({ page, onPage, onRepo, children }: Props) {
  const { t } = useI18n();
  return (
    <Col gap={0.5} className="w-52 shrink-0 overflow-y-auto rounded-2xl bg-card p-2 shadow-sm">
      <Heading as="h2" className="p-2">
        {t('settings')}
      </Heading>
      {children}
      {groups.map(([group, pages]) => (
        <Col key={group} gap={0.5}>
          <Text size="xs" tone="muted" weight="semibold" className="px-2 pt-2">
            {t(group)}
          </Text>
          {pages.map(([id, Icon, label]) => (
            <PlainButton
              key={id}
              id={`settings-${id}`}
              aria-current={page === id ? 'page' : undefined}
              className={cn(item, page === id && 'bg-secondary font-semibold text-primary')}
              onClick={() => onPage(id)}
            >
              <Icon className="size-4 shrink-0" />
              {t(label)}
            </PlainButton>
          ))}
        </Col>
      ))}
      {onRepo && (
        <Col gap={0.5}>
          <Text size="xs" tone="muted" weight="semibold" className="px-2 pt-2">
            {t('groupRepo')}
          </Text>
          <PlainButton id="settings-repo" className={item} onClick={onRepo}>
            <BookMarked className="size-4 shrink-0" />
            {t('openRepoSettings')}
          </PlainButton>
        </Col>
      )}
    </Col>
  );
}
