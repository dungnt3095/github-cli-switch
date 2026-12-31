import { cn } from 'cn';
import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

export const Card = ({ className, ...props }: ComponentProps<'section'>) => (
  <section
    className={cn('flex min-h-0 flex-col rounded-2xl border border-white bg-card p-3 shadow-sm', className)}
    {...props}
  />
);

export const CardTitle = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <h2 className="flex min-w-0 items-center gap-2 font-bold whitespace-nowrap">
    <span className="grid size-6 shrink-0 place-items-center rounded-md bg-secondary text-primary">
      <Icon className="size-4" />
    </span>
    {children}
  </h2>
);
