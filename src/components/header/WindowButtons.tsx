import { useWindowActions } from '@/hooks/useWindowActions';
import { Flex, PlainButton } from '@/components/common';
import { Minus, Square, X } from 'lucide-react';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';

const style = 'rounded-md p-1.5 hover:bg-white/15';

export function WindowButtons({ fail }: { fail: Fail }) {
  const { t } = useI18n();
  const act = useWindowActions(fail);
  return (
    <Flex gap={1} className="self-start">
      <PlainButton
        className={style}
        title={t('minimize')}
        aria-label={t('minimize')}
        onClick={act('minimize')}
      >
        <Minus className="size-4" />
      </PlainButton>
      <PlainButton
        className={style}
        title={t('maximize')}
        aria-label={t('maximize')}
        onClick={act('toggleMaximize')}
      >
        <Square className="size-3.5" />
      </PlainButton>
      <PlainButton
        className="rounded-md p-1.5 hover:bg-destructive"
        title={t('close')}
        aria-label={t('close')}
        onClick={act('close')}
      >
        <X className="size-4" />
      </PlainButton>
    </Flex>
  );
}
