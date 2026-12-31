import { Box, Checkbox, PlainButton, Row, Text } from '@/components/common';
import { cn } from 'cn';
import type { Change } from '@/lib/api';
import { kindColors } from './types';

type Props = {
  title: string;
  staged: boolean;
  files: Change[];
  busy: boolean;
  selected: string | null;
  onSelect: (file: Change) => void;
  onToggle: (files: Change[]) => void;
};

/** Một nhóm file (đã staged hoặc chưa). Ô tick đánh dấu "đang staged". */
export function ChangeGroup({ title, staged, files, busy, selected, onSelect, onToggle }: Props) {
  return (
    <Box className="mt-1.5">
      <Row as="label" gap={2} className="border-b py-1 text-xs font-semibold text-muted-foreground">
        <Checkbox
          className={staged ? 'all-staged' : 'all-unstaged'}
          checked={staged}
          disabled={busy}
          onChange={() => onToggle(files)}
        />
        {title}
      </Row>
      <Box as="ul">
        {files.map((file) => {
          const code = staged ? file.index : file.work;
          return (
            <Row
              as="li"
              gap={2}
              key={file.path}
              className={cn('rounded px-0.5 py-0.5', selected === file.path && 'bg-secondary')}
            >
              <Checkbox
                aria-label={file.path}
                checked={staged}
                disabled={busy}
                onChange={() => onToggle([file])}
              />
              <Text
                as="span"
                size="xs"
                weight="bold"
                className={cn('w-5 shrink-0 rounded text-center font-mono', kindColors[code])}
              >
                {code === '?' ? 'A' : code}
              </Text>
              <PlainButton
                className="change min-w-0 flex-1 truncate text-left text-xs"
                title={file.path}
                onClick={() => onSelect(file)}
              >
                {file.from ? `${file.from} → ${file.path}` : file.path}
              </PlainButton>
            </Row>
          );
        })}
      </Box>
    </Box>
  );
}
