import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/useI18n';
import { api, type GhItem, type GhKind } from '@/lib/api';
import { ago } from '@/lib/time';
import { RunJobs } from './RunJobs';
import { runningStates, stateKeys, tone } from './states';

type Props = { kind: GhKind; item: GhItem; repo: string; login: string };

export function GhRow({ kind, item, repo, login }: Props) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const expandable = kind === 'actions';
  const Chevron = open ? ChevronDown : ChevronRight;
  const state = stateKeys[item.state];

  return (
    <li className="border-b py-2">
      <div className="flex items-center gap-2">
        <button
          className="run flex min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-default"
          disabled={!expandable}
          aria-expanded={expandable ? open : undefined}
          onClick={() => setOpen(!open)}
        >
          {expandable && <Chevron className="size-4 shrink-0" />}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{item.title}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {item.meta} {item.date && `· ${ago(Date.parse(item.date) / 1000, lang)}`}
            </span>
          </span>
        </button>
        {item.state && (
          <span className={`rounded bg-secondary px-1.5 text-xs ${tone(item.state)}`}>
            {state ? t(state) : item.state}
          </span>
        )}
        <Button
          variant="outline"
          size="icon-sm"
          title={t('openOnGithub')}
          aria-label={t('openOnGithub')}
          onClick={() => api.open(item.url)}
        >
          <ExternalLink />
        </Button>
      </div>
      {open && (
        <RunJobs
          repo={repo}
          id={item.id}
          login={login}
          running={runningStates.includes(item.state)}
          failed={item.state === 'failure'}
        />
      )}
    </li>
  );
}
