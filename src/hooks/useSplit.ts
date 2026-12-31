import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { readStored, writeStored } from '@/lib/storage';

type Options = {
  /** Khoá nhớ kích thước trên máy. */
  id: string;
  initial: number;
  min: number;
  max: number;
  vertical?: boolean;
  /** `percent` theo phần tử cha, `px` theo điểm ảnh tính từ mép đầu của cha. */
  unit?: 'percent' | 'px';
};

/** Kéo thanh chia để đổi kích thước ô đứng trước; bấm đúp để về mặc định. */
export function useSplit({ id, initial, min, max, vertical = false, unit = 'percent' }: Options) {
  const key = `split:${id}`;
  const [size, setSize] = useState(() => readStored(key, initial));
  const current = useRef(size);

  const apply = (next: number) => {
    current.current = Math.min(Math.max(next, min), max);
    setSize(current.current);
  };
  const save = () => writeStored(key, current.current);

  const handle = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const box = e.currentTarget.parentElement!.getBoundingClientRect();
      const offset = vertical ? e.clientY - box.top : e.clientX - box.left;
      apply(unit === 'px' ? offset : (offset / (vertical ? box.height : box.width)) * 100);
    },
    onPointerUp: save,
    onKeyDown: (e: KeyboardEvent) => {
      const [back, forward] = vertical ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
      if (e.key !== back && e.key !== forward) return;
      e.preventDefault();
      apply(current.current + (e.key === forward ? 1 : -1) * (unit === 'px' ? 16 : 2));
      save();
    },
    onDoubleClick: () => {
      apply(initial);
      save();
    },
  };
  return { size: Math.min(Math.max(size, min), max), handle };
}
