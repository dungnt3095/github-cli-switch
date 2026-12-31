import { useEffect, useRef } from 'react';
import { mountTerminal } from '@/lib/terminal/views';

/** Gắn xterm của tab vào phần tử khi nó đang hiện. */
export function useTerminalMount(id: string, visible: boolean) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (visible && host.current) return mountTerminal(id, host.current);
  }, [id, visible]);
  return host;
}
