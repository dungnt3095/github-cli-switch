import { Info } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button, Grid, Input, Label, Select, Switch } from '@/components/common';
import type { Ask } from '@/components/git/types';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import type { useRepoAdmin } from '@/hooks/useRepoAdmin';
import { useI18n } from '@/i18n/useI18n';
import type { AdminInfo } from '@/lib/api';

type Props = { admin: ReturnType<typeof useRepoAdmin>; info: AdminInfo; repo: string; ask: Ask };

const switches = [
  ['has_issues', 'featureIssues'],
  ['has_wiki', 'featureWiki'],
  ['has_projects', 'featureProjects'],
  ['allow_merge_commit', 'mergeCommit'],
  ['allow_squash_merge', 'mergeSquash'],
  ['allow_rebase_merge', 'mergeRebase'],
  ['delete_branch_on_merge', 'deleteOnMerge'],
] as const;

export function GeneralCard({ admin, info, repo, ask }: Props) {
  const { t } = useI18n();
  const { fields } = info;
  const saved = { description: fields.description ?? '', homepage: fields.homepage ?? '' };
  const [text, setText] = useState(saved);
  const changed = text.description !== saved.description || text.homepage !== saved.homepage;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    admin.update(text);
  };
  const names: Record<string, string> = {
    public: t('visPublic'),
    private: t('visPrivate'),
    internal: t('visInternal'),
  };
  const visibilities = fields.visibility === 'internal' ? Object.keys(names) : ['public', 'private'];
  const setVisibility = (visibility: string) =>
    visibility !== fields.visibility &&
    ask({
      title: t('visibilityTitle', repo, names[visibility]),
      text: t('visibilityText'),
      confirm: t('changeIt'),
      tone: 'primary',
      action: () => admin.update({ visibility }),
    });

  return (
    <SettingsCard icon={Info} title={t('generalTitle')}>
      <Grid as="form" gap={2} onSubmit={submit}>
        {(['description', 'homepage'] as const).map((field) => (
          <Grid key={field} gap={1}>
            <Label htmlFor={`repo-${field}`}>{t(`${field}Label`)}</Label>
            <Input
              id={`repo-${field}`}
              className="h-8 text-xs"
              value={text[field]}
              onChange={(e) => setText({ ...text, [field]: e.target.value })}
            />
          </Grid>
        ))}
        {changed && (
          <Button type="submit" size="sm" className="justify-self-start" disabled={admin.busy}>
            {t('saveDetails')}
          </Button>
        )}
      </Grid>
      <SettingsRow title={t('visibilityLabel')}>
        <Select
          id="repo-visibility"
          aria-label={t('visibilityLabel')}
          className="h-7 w-40 text-xs"
          value={fields.visibility}
          options={visibilities.map((v): [string, string] => [v, names[v]])}
          onChange={setVisibility}
        />
      </SettingsRow>
      <SettingsRow title={t('defaultBranchLabel')}>
        <Select
          id="repo-branch"
          aria-label={t('defaultBranchLabel')}
          className="h-7 w-40 text-xs"
          value={fields.default_branch}
          options={info.branches.map((b): [string, string] => [b, b])}
          onChange={(branch) => admin.update({ default_branch: branch })}
        />
      </SettingsRow>
      {switches.map(([field, label]) => (
        <SettingsRow key={field} title={t(label)}>
          <Switch
            id={`repo-${field}`}
            label={t(label)}
            checked={fields[field]}
            onChange={(on) => !admin.busy && admin.update({ [field]: on })}
          />
        </SettingsRow>
      ))}
    </SettingsCard>
  );
}
