import type { ComponentPropsWithRef, ElementType } from 'react';

/** Props riêng của component cộng với props của thẻ được chọn qua `as`. */
export type PolyProps<T extends ElementType, Own> = Own & { as?: T } & Omit<
    ComponentPropsWithRef<T>,
    keyof Own | 'as'
  >;

export type Gap = 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 4;

// Tailwind chỉ sinh CSS cho tên lớp viết đầy đủ, nên phải liệt kê từng cái.
export const gaps: Record<Gap, string> = {
  0.5: 'gap-0.5',
  1: 'gap-1',
  1.5: 'gap-1.5',
  2: 'gap-2',
  2.5: 'gap-2.5',
  3: 'gap-3',
  4: 'gap-4',
};
