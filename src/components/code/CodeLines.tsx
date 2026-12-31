import { cn } from 'cn';
import { useMemo } from 'react';
import { Box, Flex, Text } from '@/components/common';
import { highlightLines } from '@/lib/highlight';

type Props = { path: string; text: string; wrap: boolean };

export function CodeLines({ path, text, wrap }: Props) {
  const lines = useMemo(() => highlightLines(path, text), [path, text]);
  return (
    <Box className="code selectable min-h-0 flex-1 overflow-auto py-1 font-mono text-[11.5px]">
      <Box className={wrap ? '' : 'min-w-max'}>
        {lines.map((tokens, i) => (
          <Flex key={i} className={cn('min-h-4', wrap ? 'whitespace-pre-wrap' : 'whitespace-pre')}>
            <Text as="span" tone="muted" className="w-12 shrink-0 pr-3 text-right select-none">
              {i + 1}
            </Text>
            <Text as="span" className={wrap ? 'min-w-0 flex-1 pr-2 wrap-anywhere' : 'pr-2'}>
              {tokens.map((token, j) => (
                <Box as="span" key={j} className={token.className}>
                  {token.text}
                </Box>
              ))}
            </Text>
          </Flex>
        ))}
      </Box>
    </Box>
  );
}
