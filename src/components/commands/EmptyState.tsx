import { Col, Flex, Grid, Heading, Text } from '@/components/common';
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
    <Col align="center" justify="center" gap={2.5} className="min-h-full text-center">
      <EmptyArt />
      <Heading className="text-[17px]">{t('emptyTitle')}</Heading>
      <Text tone="muted" className="max-w-80">
        {t('emptyText')}
      </Text>
      <Flex as="ul" justify="center" gap={4} className="mt-5 w-full text-xs text-muted-foreground">
        {features.map(([Icon, key]) => (
          <Col as="li" align="center" gap={2} key={key} className="max-w-28 min-w-0 flex-1">
            <Grid as="span" className="h-9 w-10 place-items-center rounded-xl bg-secondary text-primary">
              <Icon className="size-4" />
            </Grid>
            {t(key)}
          </Col>
        ))}
      </Flex>
    </Col>
  );
}
