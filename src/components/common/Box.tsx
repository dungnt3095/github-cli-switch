import { cn } from 'cn';
import type { ElementType } from 'react';
import type { PolyProps } from './types';

export type BoxOwn = {
  /** Khung trắng có viền, dùng cho các ô nội dung. */
  panel?: boolean;
  className?: string;
};

/** Khối cơ bản. `as` đổi thẻ HTML, mặc định là div. */
export function Box<T extends ElementType = 'div'>({ as, panel, className, ...props }: PolyProps<T, BoxOwn>) {
  const Tag: ElementType = as ?? 'div';
  return <Tag className={cn(panel && 'rounded-lg border bg-popover', className) || undefined} {...props} />;
}
