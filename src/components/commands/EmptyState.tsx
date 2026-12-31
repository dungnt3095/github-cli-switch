import { Play, SquareTerminal, Star } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import { EmptyArt } from './EmptyArt';

const features = [
  [SquareTerminal, 'featureView'],
  [Play, 'featureRun'],
  [Star, 'featurePin'],
] as const;

export function EmptyState() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-2.5 text-center">
      <EmptyArt />
      <h3 className="text-[17px] font-bold">{t('emptyTitle')}</h3>
      <p className="max-w-80 text-muted-foreground">{t('emptyText')}</p>
      <ul className="mt-5 flex w-full justify-center gap-4 text-xs text-muted-foreground">
        {features.map(([Icon, key]) => (
          <li key={key} className="flex max-w-28 min-w-0 flex-1 flex-col items-center gap-2">
            <span className="grid h-9 w-10 place-items-center rounded-xl bg-secondary text-primary">
              <Icon className="size-4" />
            </span>
            {t(key)}
          </li>
        ))}
      </ul>
    </div>
  );
}
