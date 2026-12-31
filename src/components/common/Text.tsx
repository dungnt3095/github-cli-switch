import { cn } from 'cn';
import type { ElementType } from 'react';
import { Box, type BoxOwn } from './Box';
import type { PolyProps } from './types';

const sizes = { tiny: 'text-[10px]', small: 'text-[11px]', xs: 'text-xs', sm: 'text-sm' };
const tones = {
  muted: 'text-muted-foreground',
  primary: 'text-primary',
  danger: 'text-destructive',
  warning: 'text-amber-700 dark:text-amber-300',
};
const weights = { medium: 'font-medium', semibold: 'font-semibold', bold: 'font-bold' };

type TextOwn = BoxOwn & {
  size?: keyof typeof sizes;
  tone?: keyof typeof tones;
  weight?: keyof typeof weights;
  /** Cắt bằng dấu ba chấm khi quá dài. */
  truncate?: boolean;
};

export function Text<T extends ElementType = 'p'>(props: PolyProps<T, TextOwn>) {
  const { as = 'p', size, tone, weight, truncate, className, ...rest } = props as PolyProps<'p', TextOwn>;
  return (
    <Box
      as={as as 'p'}
      {...rest}
      className={cn(
        truncate && 'truncate',
        size && sizes[size],
        tone && tones[tone],
        weight && weights[weight],
        className,
      )}
    />
  );
}

/** Tiêu đề: mặc định h3 in đậm. */
export function Heading<T extends ElementType = 'h3'>(props: PolyProps<T, TextOwn>) {
  const { as = 'h3', ...rest } = props as PolyProps<'h3', TextOwn>;
  return <Text weight="bold" {...rest} as={as as 'h3'} />;
}
