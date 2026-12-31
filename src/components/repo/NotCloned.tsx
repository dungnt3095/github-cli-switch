import { Button, Flex, Grid, Text } from '@/components/common';
import { Download, Folder } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import type { FolderActions } from './actions';

export function NotCloned({ actions }: { actions: FolderActions }) {
  const { t } = useI18n();
  return (
    <Grid gap={3} className="m-auto justify-items-center text-center">
      <Download className="size-10 text-primary" />
      <Text>{t('notCloned')}</Text>
      <Flex wrap justify="center" gap={2}>
        <Button id="clone" onClick={actions.onClone}>
          <Download />
          {t('clone')}
        </Button>
        <Button variant="outline" onClick={actions.onChoose}>
          <Folder />
          {t('chooseExisting')}
        </Button>
      </Flex>
    </Grid>
  );
}
