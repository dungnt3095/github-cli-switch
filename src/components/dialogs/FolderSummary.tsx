import { Box, Checkbox, Grid, Row, Text } from '@/components/common';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import type { useFolderPreview } from '@/hooks/useFolderPreview';
import type { Profile } from '@/lib/api';

type Props = {
  result: ReturnType<typeof useFolderPreview>;
  accepted: boolean;
  profile?: Profile;
  onAccept: (accepted: boolean) => void;
};

export function FolderSummary({ result, accepted, profile, onAccept }: Props) {
  const { t } = useI18n();
  if (!result)
    return (
      <Text size="xs" tone="muted">
        {t('checkingFolder')}
      </Text>
    );
  if (!result.preview)
    return (
      <Text size="xs" tone="danger">
        {errorText(t, result.error)}
      </Text>
    );
  const { hasRemote, hasCommits, files, sensitive } = result.preview;
  if (hasRemote)
    return (
      <Text size="xs" tone="danger">
        {t('errHasRemote')}
      </Text>
    );
  return (
    <Grid gap={2} className="text-xs">
      <Text className="rounded-lg bg-secondary p-2">
        {hasCommits ? t('willPush') : t('willCommit', files)}
      </Text>
      {!hasCommits && profile && <Text>{t('author', `${profile.name} <${profile.email}>`)}</Text>}
      {!hasCommits && !profile && <Text tone="danger">{t('errNoIdentity')}</Text>}
      {hasCommits && files > 0 && (
        <Text className="text-amber-800 dark:text-amber-300">{t('notPushed', files)}</Text>
      )}
      {sensitive.length > 0 && (
        <Box className="rounded-lg bg-amber-100 p-2 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
          <Text>{t('secretFiles')}</Text>
          <Box as="ul" className="selectable my-1 max-h-20 overflow-y-auto font-mono">
            {sensitive.map((file) => (
              <Box as="li" key={file}>
                {file}
              </Box>
            ))}
          </Box>
          <Row as="label" gap={2} className="font-semibold">
            <Checkbox checked={accepted} onChange={(e) => onAccept(e.target.checked)} />
            {t('secretConfirm')}
          </Row>
        </Box>
      )}
    </Grid>
  );
}
