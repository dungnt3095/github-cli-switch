import { Box, Button, PlainButton, Row, Text } from '@/components/common';
import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import { useState } from 'react';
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
    <Box as="li" className="border-b py-2">
      <Row gap={2}>
        <PlainButton
          className="run flex min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-default"
          disabled={!expandable}
          aria-expanded={expandable ? open : undefined}
          onClick={() => setOpen(!open)}
        >
          {expandable && <Chevron className="size-4 shrink-0" />}
          <Text as="span" className="min-w-0 flex-1">
            <Text as="span" truncate weight="medium" className="block">
              {item.title}
            </Text>
            <Text as="span" truncate size="xs" tone="muted" className="block">
              {item.meta} {item.date && `· ${ago(Date.parse(item.date) / 1000, lang)}`}
            </Text>
          </Text>
        </PlainButton>
        {item.state && (
          <Text as="span" className={`rounded bg-secondary px-1.5 text-xs ${tone(item.state)}`}>
            {state ? t(state) : item.state}
          </Text>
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
      </Row>
      {open && (
        <RunJobs
          repo={repo}
          id={item.id}
          login={login}
          running={runningStates.includes(item.state)}
          failed={item.state === 'failure'}
        />
      )}
    </Box>
  );
}
