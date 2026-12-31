import { ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRunJobs } from '@/hooks/useRunJobs';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import { runGh } from '@/lib/terminal/gh';
import { StatusIcon } from './StatusIcon';

type Props = { repo: string; id: number; login: string; running: boolean; failed: boolean };

export function RunJobs({ repo, id, login, running, failed }: Props) {
  const { t } = useI18n();
  const { jobs, error } = useRunJobs(repo, id, login, running);
  const showLog = () => {
    const argv = ['gh', 'run', 'view', String(id), '-R', repo, '--log-failed'];
    runGh({ argv, cwd: null, login, loginWindowTitle: t('loginWindow') }).catch(() => {});
  };
  if (error !== undefined) return <p className="selectable py-1 text-destructive">{errorText(t, error)}</p>;
  if (!jobs) return <p className="py-1 text-xs text-muted-foreground">{t('loading')}</p>;

  return (
    <div className="mt-1 grid gap-2 rounded-lg bg-secondary/50 p-2">
      {jobs.map((job) => (
        <div key={job.name}>
          <p className="flex items-center gap-2 font-semibold">
            <StatusIcon {...job} />
            {job.name}
          </p>
          <ul className="mt-1 ml-6 text-xs">
            {job.steps.map((step, i) => (
              <li key={i} className="flex items-center gap-2 py-0.5">
                <StatusIcon {...step} />
                <span className={step.status === 'in_progress' ? 'font-semibold' : ''}>{step.name}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {failed && (
        <Button variant="outline" size="xs" className="justify-self-start" onClick={showLog}>
          <ScrollText />
          {t('failedLog')}
        </Button>
      )}
    </div>
  );
}
