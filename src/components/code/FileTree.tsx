import { cn } from 'cn';
import { ChevronDown, ChevronRight, File, Folder } from 'lucide-react';
import { Box, Col, Input, PlainButton, Text } from '@/components/common';
import { useFileTree } from '@/hooks/useFileTree';
import { useI18n } from '@/i18n/useI18n';

type Props = { files: string[]; selected: string | null; onSelect: (path: string) => void };

export function FileTree({ files, selected, onSelect }: Props) {
  const { t } = useI18n();
  const tree = useFileTree(files, selected);

  return (
    <Col panel gap={1} className="min-h-0 min-w-0 p-1.5">
      <Input
        id="code-search"
        value={tree.query}
        placeholder={t('searchFile')}
        aria-label={t('searchFile')}
        onChange={(event) => tree.setQuery(event.target.value)}
      />
      <Box className="min-h-0 flex-1 overflow-auto">
        {tree.shown.map((row) => {
          const open = tree.open.has(row.path);
          const Chevron = open ? ChevronDown : ChevronRight;
          return (
            <PlainButton
              key={row.path}
              title={row.path}
              aria-expanded={row.dir ? open : undefined}
              aria-current={row.path === selected}
              style={{ paddingLeft: `${row.depth * 0.75 + 0.25}rem` }}
              className={cn(
                'code-row flex w-full items-center gap-1 rounded py-0.5 pr-1 text-left text-xs hover:bg-secondary',
                row.path === selected && 'bg-secondary font-semibold text-primary',
              )}
              onClick={() => (row.dir ? tree.toggle(row.path) : onSelect(row.path))}
            >
              {row.dir ? <Chevron className="size-3 shrink-0" /> : <Box as="span" className="w-3 shrink-0" />}
              {row.dir ? (
                <Folder className="size-3.5 shrink-0 text-primary" />
              ) : (
                <File className="size-3.5 shrink-0 text-muted-foreground" />
              )}
              <Text as="span" truncate>
                {row.name}
              </Text>
            </PlainButton>
          );
        })}
        {tree.shown.length === 0 && (
          <Text size="xs" tone="muted" className="p-2">
            {t(files.length ? 'noFile' : 'noFiles')}
          </Text>
        )}
        {tree.hidden > 0 && (
          <Text size="xs" tone="muted" className="p-2">
            {t('moreFiles', tree.hidden)}
          </Text>
        )}
      </Box>
    </Col>
  );
}
