import { cn } from 'cn';
import type { ComponentProps } from 'react';
import { useI18n } from '@/i18n/useI18n';

/** Thanh kéo giữa hai ô. `vertical` là thanh nằm ngang, kéo lên xuống. */
export function Splitter({ vertical, className, ...props }: ComponentProps<'div'> & { vertical?: boolean }) {
  const { t } = useI18n();
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation={vertical ? 'horizontal' : 'vertical'}
      aria-label={t('resizePane')}
      title={t('resizePane')}
      className={cn(
        'group grid shrink-0 touch-none place-items-center',
        vertical ? 'h-2 cursor-row-resize' : 'w-2 cursor-col-resize',
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'rounded-full bg-border group-hover:bg-primary group-focus-visible:bg-primary',
          vertical ? 'h-0.5 w-10' : 'h-10 w-0.5',
        )}
      />
    </div>
  );
}
