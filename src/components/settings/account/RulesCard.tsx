import { ArrowRight, FolderOpen, Repeat, Trash2 } from 'lucide-react';
import { Button, Col, Input, Row, Select, Switch, Text } from '@/components/common';
import { SettingsCard } from '@/components/settings/SettingsCard';
import type { Fail } from '@/hooks/useNotify';
import { useSwitchRules } from '@/hooks/useSwitchRules';
import { useI18n } from '@/i18n/useI18n';
import type { State } from '@/lib/api';

type Props = { state: State; login: string; fail: Fail };

export function RulesCard({ state, login, fail }: Props) {
  const { t } = useI18n();
  const s = useSwitchRules(login, fail);
  return (
    <SettingsCard icon={Repeat} title={t('pageRules')} note={t('rulesNote')}>
      {s.rules.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noRules')}
        </Text>
      )}
      {s.rules.map((rule) => (
        <Col key={rule.folder} className="border-t pt-2">
          <Row gap={2}>
            <Text as="span" size="xs" truncate className="min-w-0 flex-1 font-mono" title={rule.folder}>
              {rule.folder}
            </Text>
            <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
            <Text as="span" size="xs" truncate className="max-w-28">
              {rule.login}
            </Text>
            <Switch
              id={`rule-${rule.folder}`}
              label={t('ruleEnabled', rule.folder)}
              checked={rule.enabled}
              onChange={(enabled) => s.update(rule.folder, { enabled })}
            />
            <Button
              variant="ghost"
              size="icon-xs"
              title={t('drop')}
              aria-label={t('drop')}
              onClick={() => s.remove(rule.folder)}
            >
              <Trash2 className="text-destructive" />
            </Button>
          </Row>
          {!state.profiles[rule.login] && (
            <Text size="xs" tone="warning">
              {t('ruleNeedsProfile')}
            </Text>
          )}
        </Col>
      ))}
      <Row as="form" gap={2} wrap className="rounded-lg bg-secondary p-2" onSubmit={s.add}>
        <Input
          id="rule-folder"
          aria-label={t('ruleFolder')}
          placeholder={t('ruleFolder')}
          className="h-8 min-w-32 flex-1 bg-popover text-xs"
          value={s.draft.folder}
          onChange={(e) => s.change({ folder: e.target.value })}
        />
        <Button
          variant="outline"
          size="icon-sm"
          title={t('browseFolder')}
          aria-label={t('browseFolder')}
          onClick={() => s.browse(t('chooseFolder'))}
        >
          <FolderOpen />
        </Button>
        <Select
          id="rule-account"
          aria-label={t('ruleAccount')}
          className="h-8 w-36 text-xs"
          value={s.draft.login}
          options={state.accounts.map((a): [string, string] => [a.login, a.login])}
          onChange={(next) => s.change({ login: next })}
        />
        <Button id="rule-add" type="submit" size="sm" disabled={!s.draft.folder.trim()}>
          {t('addRule')}
        </Button>
      </Row>
    </SettingsCard>
  );
}
