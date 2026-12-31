import { cn } from 'cn';
import { useEffect, useRef } from 'react';
import { mountTerminal } from '@/lib/terminal/views';

export function TerminalHost({ id, visible }: { id: string; visible: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (visible && host.current) return mountTerminal(id, host.current);
  }, [id, visible]);
  return <div ref={host} className={cn('selectable min-h-0 flex-1 px-2 py-1.5', !visible && 'hidden')} />;
}
