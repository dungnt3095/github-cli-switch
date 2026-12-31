import { useEffect, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { readStored, writeStored } from '@/lib/storage';

const MIN = 160;
const max = () => window.innerHeight - 60;
const clamp = (height: number) => Math.min(Math.max(height, MIN), max());

/** Độ cao khung terminal: kéo, phím mũi tên, bấm đúp để phóng to / thu lại; app nhớ lần sau. */
export function useTerminalHeight() {
  const [height, setHeight] = useState(() =>
    clamp(readStored('terminalHeight', Math.round(window.innerHeight * 0.45))),
  );
  useEffect(() => writeStored('terminalHeight', height), [height]);
  useEffect(() => {
    const fit = () => setHeight(clamp);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    // Khung cách mép dưới cửa sổ 8px.
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      setHeight(clamp(window.innerHeight - event.clientY - 8));
    }
  };
  const onDoubleClick = () => setHeight((h) => (h >= max() ? clamp(window.innerHeight * 0.45) : max()));
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowUp: 40, ArrowDown: -40 }[event.key];
    if (!step) return;
    event.preventDefault();
    setHeight((h) => clamp(h + step));
  };

  return { height, handle: { onPointerDown, onPointerMove, onDoubleClick, onKeyDown } };
}
