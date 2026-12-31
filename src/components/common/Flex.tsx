import { cn } from 'cn';
import type { ElementType } from 'react';
import { Box, type BoxOwn } from './Box';
import { gaps, type Gap, type PolyProps } from './types';

const aligns = { start: 'items-start', center: 'items-center', end: 'items-end' };
const justifies = { center: 'justify-center', between: 'justify-between', end: 'justify-end' };

type FlexOwn = BoxOwn & {
  col?: boolean;
  inline?: boolean;
  wrap?: boolean;
  align?: keyof typeof aligns;
  justify?: keyof typeof justifies;
  gap?: Gap;
};

type Props<T extends ElementType> = PolyProps<T, FlexOwn>;

export function Flex<T extends ElementType = 'div'>(props: Props<T>) {
  const { col, inline, wrap, align, justify, gap, className, ...rest } = props as Props<'div'>;
  return (
    <Box
      {...rest}
      className={cn(
        inline ? 'inline-flex' : 'flex',
        col && 'flex-col',
        wrap && 'flex-wrap',
        align && aligns[align],
        justify && justifies[justify],
        gap && gaps[gap],
        className,
      )}
    />
  );
}

/** Hàng ngang, các phần tử canh giữa theo chiều dọc. */
export function Row<T extends ElementType = 'div'>(props: Props<T>) {
  return <Flex align="center" {...(props as Props<'div'>)} />;
}

/** Cột dọc. */
export function Col<T extends ElementType = 'div'>(props: Props<T>) {
  return <Flex col {...(props as Props<'div'>)} />;
}
