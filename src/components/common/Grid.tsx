import { cn } from 'cn';
import type { ElementType } from 'react';
import { Box, type BoxOwn } from './Box';
import { gaps, type Gap, type PolyProps } from './types';

const columns = { 1: 'grid-cols-1', 2: 'grid-cols-2' };

type GridOwn = BoxOwn & { cols?: keyof typeof columns; gap?: Gap };

export function Grid<T extends ElementType = 'div'>(props: PolyProps<T, GridOwn>) {
  const { cols, gap, className, ...rest } = props as PolyProps<'div', GridOwn>;
  return <Box {...rest} className={cn('grid', cols && columns[cols], gap && gaps[gap], className)} />;
}
