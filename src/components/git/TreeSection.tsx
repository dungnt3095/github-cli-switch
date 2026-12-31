import { Box, PlainButton, Text } from '@/components/common';
import { cn } from 'cn';
import { ChevronDown, ChevronRight, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';

export function TreeSection({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  const Chevron = open ? ChevronDown : ChevronRight;
  return (
    <Box as="section" className="shrink-0 border-b pb-1.5">
      <PlainButton
        className="flex w-full items-center gap-1 py-1 text-left font-bold text-muted-foreground uppercase"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Chevron className="size-3.5" />
        <Text as="span" truncate>
          {title}
        </Text>
      </PlainButton>
      {open && <Box as="ul">{children}</Box>}
    </Box>
  );
}

type Props = {
  icon: LucideIcon;
  label: string;
  title?: string;
  active?: boolean;
  suffix?: ReactNode;
  onClick?: () => void;
  onDoubleClick?: () => void;
};

export function TreeRow({ icon: Icon, label, title, active, suffix, onClick, onDoubleClick }: Props) {
  return (
    <Box as="li">
      <PlainButton
        className={cn(
          'ref flex w-full items-center gap-1.5 rounded-md py-1 pr-1.5 pl-3 text-left hover:bg-secondary',
          active && 'bg-secondary font-semibold text-primary',
        )}
        title={title ?? label}
        onClick={onClick}
        onDoubleClick={onDoubleClick}
      >
        <Icon className="size-3.5 shrink-0" />
        <Text as="span" truncate className="min-w-0 flex-1">
          {label}
        </Text>
        {suffix}
      </PlainButton>
    </Box>
  );
}
