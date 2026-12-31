import { Trash2, UserPlus, Users } from 'lucide-react';
import { Box, Button, Input, Row, Select, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsCard } from '@/components/settings/SettingsCard';
import type { Fail } from '@/hooks/useNotify';
import { usePeople } from '@/hooks/usePeople';
import { useI18n } from '@/i18n/useI18n';
import { roles } from './roles';

type Props = { repo: string; login: string; organization: boolean; ask: Ask; fail: Fail };

export function PeopleCard({ repo, login, organization, ask, fail }: Props) {
  const { t } = useI18n();
  const people = usePeople(repo, login, ask, fail);
  const owner = repo.split('/')[0].toLowerCase();
  const options = Object.values(roles).map(([key, value]): [string, string] => [value, t(key)]);
  const roleName = (role: string) => (roles[role] ? t(roles[role][0]) : role);
  return (
    <SettingsCard icon={Users} title={t('peopleTitle')} note={t('peopleNote')}>
      <fieldset disabled={people.busy} className="flex min-w-0 flex-col gap-2">
        <Row as="form" gap={2} onSubmit={people.invite}>
          <Input
            id="invite-user"
            aria-label={t('usernameLabel')}
            placeholder={t('usernameLabel')}
            className="h-8 min-w-0 flex-1 text-xs"
            value={people.user}
            onChange={(e) => people.setUser(e.target.value)}
          />
          {/* Repo cá nhân chỉ có một mức quyền cho người cộng tác. */}
          {organization && (
            <Select
              id="invite-role"
              aria-label={t('roleLabel')}
              className="h-8 w-32 text-xs"
              value={people.role}
              options={options}
              onChange={people.setRole}
            />
          )}
          <Button id="invite" type="submit" size="sm" disabled={people.busy || !people.user.trim()}>
            <UserPlus />
            {t('invite')}
          </Button>
        </Row>
        {people.list?.length === 0 && (
          <Text size="xs" tone="muted">
            {t('noPeople')}
          </Text>
        )}
        {people.list?.map((person) => (
          <Row key={`${person.login} ${person.invitation}`} gap={2} className="border-t pt-2">
            <Box className="min-w-0 flex-1">
              <Text size="sm" truncate className="selectable">
                {person.login}
              </Text>
              {person.invitation && (
                <Text size="xs" tone="muted">
                  {t('pending')}
                </Text>
              )}
            </Box>
            {organization && !person.invitation && roles[person.role] ? (
              <Select
                id={`role-${person.login}`}
                aria-label={t('roleLabel')}
                className="h-7 w-32 text-xs"
                value={roles[person.role][1]}
                options={options}
                onChange={(role) => people.grant(person.login, role)}
              />
            ) : (
              <Text as="span" size="xs" tone="muted">
                {roleName(person.role)}
              </Text>
            )}
            {person.login.toLowerCase() !== owner && (
              <Button
                variant="outline"
                size="icon-sm"
                title={t('removeIt')}
                aria-label={t('removeIt')}
                onClick={() => people.remove(person)}
              >
                <Trash2 className="text-destructive" />
              </Button>
            )}
          </Row>
        ))}
      </fieldset>
    </SettingsCard>
  );
}
