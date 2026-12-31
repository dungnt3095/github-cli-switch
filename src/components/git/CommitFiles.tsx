import { cn } from 'cn';
import { Box, Button, Heading, PlainButton, Row, Text } from '@/components/common';
import { useI18n } from '@/i18n/useI18n';
import type { Change } from '@/lib/api';
import { kindColors } from './types';

type Props = {
  hash: string;
  files: Change[];
  selected: string;
  onSelect: (path: string) => void;
  /** Quay lại danh sách thay đổi chưa commit. */
  onBack: () => void;
  changes: number;
};

/** File của commit đang chọn, đặt ở chỗ của ô Changes. */
export function CommitFiles({ hash, files, selected, onSelect, onBack, changes }: Props) {
  const { t } = useI18n();
  return (
    <Box panel className="min-h-0 overflow-y-auto p-2">
      <Row justify="between" gap={2} className="border-b pb-1">
        <Heading truncate>{t('commitFiles', hash.slice(0, 7), files.length)}</Heading>
        <Button id="back-to-changes" variant="outline" size="xs" onClick={onBack}>
          {t('tabChanges')} ({changes})
        </Button>
      </Row>
      <Box as="ul" className="mt-1">
        {files.map((file) => (
          <Row
            as="li"
            gap={2}
            key={file.path}
            className={cn('rounded px-0.5 py-0.5', selected === file.path && 'bg-secondary')}
          >
            <Text
              as="span"
              size="xs"
              weight="bold"
              className={cn('w-5 shrink-0 rounded text-center font-mono', kindColors[file.index])}
            >
              {file.index}
            </Text>
            <PlainButton
              className="commit-file min-w-0 flex-1 truncate text-left text-xs"
              title={file.path}
              aria-current={selected === file.path}
              onClick={() => onSelect(file.path)}
            >
              {file.from ? `${file.from} → ${file.path}` : file.path}
            </PlainButton>
          </Row>
        ))}
      </Box>
    </Box>
  );
}
