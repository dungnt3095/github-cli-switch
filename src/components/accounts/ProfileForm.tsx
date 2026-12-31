import { Box, Button, Flex, Heading, Row, Text } from '@/components/common';
import { ArrowLeftRight, Info, Mail, Save, Trash2, User } from 'lucide-react';
import type { FormEvent } from 'react';
import { Avatar } from '@/components/Avatar';
import type { Fail } from '@/hooks/useNotify';
import { useProfileForm } from '@/hooks/useProfileForm';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';
import { ProfileField } from './ProfileField';

type Props = {
  login: string;
  state: State;
  onChanged: () => Promise<unknown>;
  onCopy: (text: string) => void;
  onRemove: (login: string) => void;
  fail: Fail;
};

export function ProfileForm({ login, state, onChanged, onCopy, onRemove, fail }: Props) {
  const { t } = useI18n();
  const { form, note, change, submit } = useProfileForm({ login, state, onChanged, fail });
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit('switch');
  };

  return (
    <Box as="form" onSubmit={onSubmit} className="rounded-xl border p-2.5">
      <Row gap={2.5}>
        <Avatar login={login} className="size-9 text-base" />
        <Box className="min-w-0">
          <Heading className="wrap-anywhere">{login}</Heading>
          <Text tone="muted" className="text-[11.5px]">
            {t('githubAccount')}
          </Text>
        </Box>
      </Row>
      <ProfileField
        id="name"
        label={t('userName')}
        icon={User}
        value={form.name}
        onChange={(name) => change({ name })}
        onCopy={onCopy}
      />
      <ProfileField
        id="email"
        label={t('email')}
        icon={Mail}
        value={form.email}
        onChange={(email) => change({ email })}
        onCopy={onCopy}
      />
      {note && (
        <Flex as="p" gap={2} className="mt-2 rounded-lg bg-secondary p-2 text-xs text-secondary-foreground">
          <Info className="size-4 shrink-0" />
          {t(note)}
        </Flex>
      )}
      <Button type="submit" className="mt-2 w-full">
        <ArrowLeftRight />
        {t('saveAndSwitch')}
      </Button>
      <Button type="button" variant="outline" className="mt-2 w-full" onClick={() => submit('save')}>
        <Save />
        {t('saveOnly')}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mt-1 w-full text-destructive"
        onClick={() => onRemove(login)}
      >
        <Trash2 />
        {t('removeAccount')}
      </Button>
    </Box>
  );
}
