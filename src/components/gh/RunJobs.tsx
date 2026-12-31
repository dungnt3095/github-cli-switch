import { useRunLog } from '@/hooks/useRunLog';
import { Box, Button, Grid, Row, Text } from '@/components/common';
import { ScrollText } from 'lucide-react';
import { useRunJobs } from '@/hooks/useRunJobs';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import { StatusIcon } from './StatusIcon';

type Props = { repo: string; id: number; login: string; running: boolean; failed: boolean };

export function RunJobs({ repo, id, login, running, failed }: Props) {
  const { t } = useI18n();
  const { jobs, error } = useRunJobs(repo, id, login, running);
  const showLog = useRunLog(repo, id, login);
  if (error !== undefined)
    return (
      <Text tone="danger" className="selectable py-1">
        {errorText(t, error)}
      </Text>
    );
  if (!jobs)
    return (
      <Text size="xs" tone="muted" className="py-1">
        {t('loading')}
      </Text>
    );

  return (
    <Grid gap={2} className="mt-1 rounded-lg bg-secondary/50 p-2">
      {jobs.map((job) => (
        <Box key={job.name}>
          <Row as="p" gap={2} className="font-semibold">
            <StatusIcon {...job} />
            {job.name}
          </Row>
          <Box as="ul" className="mt-1 ml-6 text-xs">
            {job.steps.map((step, i) => (
              <Row as="li" gap={2} key={i} className="py-0.5">
                <StatusIcon {...step} />
                <Text as="span" className={step.status === 'in_progress' ? 'font-semibold' : ''}>
                  {step.name}
                </Text>
              </Row>
            ))}
          </Box>
        </Box>
      ))}
      {failed && (
        <Button variant="outline" size="xs" className="justify-self-start" onClick={showLog}>
          <ScrollText />
          {t('failedLog')}
        </Button>
      )}
    </Grid>
  );
}
