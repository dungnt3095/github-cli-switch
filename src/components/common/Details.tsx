import type { ComponentProps, ReactNode } from 'react';

type Props = ComponentProps<'details'> & { summary: ReactNode; summaryClassName?: string };

/** Khối đóng / mở được. */
export function Details({ summary, summaryClassName, children, ...props }: Props) {
  return (
    <details {...props}>
      <summary className={summaryClassName}>{summary}</summary>
      {children}
    </details>
  );
}
