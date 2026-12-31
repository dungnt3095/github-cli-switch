import { Row, Text } from '@/components/common';
import { FileCode } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import type { WorkTree } from '@/hooks/useWorkTree';
import { useDiff } from '@/hooks/useDiff';
import type { Change } from '@/lib/api';
import { DiffLines } from './DiffLines';
import type { Selection } from './types';

type Props = { work: WorkTree; selection: Selection | null; files: Change[] };

export function DiffPanel({ work, selection, files }: Props) {
  const { t } = useI18n();
  const { path, diff } = useDiff(work, selection, files);
  if (!selection)
    return (
      <Text tone="muted" className="m-auto p-4 text-center">
        {t('pickDiff')}
      </Text>
    );

  return (
    <>
      <Row gap={2} className="shrink-0 border-b px-2 py-1.5">
        <FileCode className="size-4 shrink-0 text-primary" />
        <Text
          as="span"
          truncate
          size="xs"
          weight="semibold"
          className="selectable min-w-0 flex-1"
          title={path}
        >
          {path}
        </Text>
        {diff && (
          <>
            <Text
              as="span"
              size="xs"
              weight="bold"
              className="rounded bg-emerald-100 px-1.5 text-emerald-700"
            >
              +{diff.added}
            </Text>
            <Text as="span" size="xs" weight="bold" className="rounded bg-red-100 px-1.5 text-red-700">
              -{diff.removed}
            </Text>
          </>
        )}
      </Row>
      {!diff ? (
        <Text size="xs" className="p-3">
          {t('loading')}
        </Text>
      ) : (
        <DiffLines lines={diff.lines} />
      )}
    </>
  );
}
