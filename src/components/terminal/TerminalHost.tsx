import { useTerminalMount } from '@/hooks/useTerminalMount';
import { Box } from '@/components/common';
import { cn } from 'cn';

export function TerminalHost({ id, visible }: { id: string; visible: boolean }) {
  const host = useTerminalMount(id, visible);
  return <Box ref={host} className={cn('selectable min-h-0 flex-1 px-2 py-1.5', !visible && 'hidden')} />;
}
