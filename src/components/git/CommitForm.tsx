import { useCommitForm } from '@/hooks/useCommitForm';
import { Button, Checkbox, Col, Heading, Input, PlainButton, Row, Text, TextArea } from '@/components/common';
import { Check } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useI18n } from '@/i18n/useI18n';
import type { Commit, Profile, WorkStatus } from '@/lib/api';

type Props = { work: WorkTree; status: WorkStatus; login: string | null; profile?: Profile; last?: Commit };

export function CommitForm({ work, status, login, profile, last }: Props) {
  const { t } = useI18n();
  const form = useCommitForm({ login, work, status, profile, last });
  const { subject, body, amend, staged, author, differs } = form;

  return (
    <Col as="form" gap={1.5} panel onSubmit={form.submit} className="min-h-0 overflow-y-auto p-2">
      <Row justify="between">
        <Heading>{t('commitInfo')}</Heading>
        <Row as="label" gap={1.5} className="text-xs">
          <Checkbox
            id="amend"
            checked={amend}
            disabled={!last}
            onChange={(e) => form.toggleAmend(e.target.checked)}
          />
          {t('amend')}
        </Row>
      </Row>
      {amend && status.upstream && status.ahead === 0 && (
        <Text size="xs" tone="warning">
          {t('amendPushed')}
        </Text>
      )}
      <Input
        id="commit-message"
        required
        autoComplete="off"
        placeholder={t('commitMessage')}
        className="h-8 shrink-0"
        value={subject}
        onChange={(e) => form.setSubject(e.target.value)}
      />
      <TextArea
        className="min-h-12 flex-1 resize-none rounded-md border p-2 select-text"
        placeholder={t('commitBody')}
        aria-label={t('commitBody')}
        value={body}
        onChange={(e) => form.setBody(e.target.value)}
      />
      <Row gap={2} wrap>
        {login && <Avatar login={login} className="size-6 text-[10px]" />}
        <Text size="xs" className="min-w-0 flex-1">
          <Text as="span" truncate title={`${author.name} <${author.email}>`} className="block">
            {author.name ? `${author.name} <${author.email}>` : t('noAuthor')}
          </Text>
          {differs && profile && (
            <PlainButton
              className="block max-w-full truncate font-semibold text-primary underline"
              onClick={form.applyProfile}
            >
              {t('useProfile', `${profile.name} <${profile.email}>`)}
            </PlainButton>
          )}
        </Text>
        <Button id="commit" type="submit" size="sm" disabled={form.disabled}>
          <Check />
          {t('commitButton', staged)}
        </Button>
        <Button
          id="commit-push"
          type="button"
          size="sm"
          variant="outline"
          disabled={form.disabled || amend || !work.canPush}
          onClick={form.commitAndPush}
        >
          {t('commitAndPush')}
        </Button>
      </Row>
    </Col>
  );
}
