import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export type Row = { id: string; title: string; note?: string; actions?: ReactNode };

export function RowList({ icon: Icon, rows, empty }: { icon: LucideIcon; rows: Row[]; empty: string }) {
  if (rows.length === 0) return <p className="p-3 text-muted-foreground">{empty}</p>;
  return (
    <ul className="min-h-0 flex-1 overflow-y-auto rounded-lg border bg-white">
      {rows.map((row) => (
        <li key={row.id} className="flex items-center gap-2 border-b px-3 py-2">
          <Icon className="size-4 shrink-0 text-primary" />
          <span className="min-w-0 flex-1">
            <span className="selectable block truncate font-medium">{row.title}</span>
            {row.note && (
              <span className="selectable block truncate text-xs text-muted-foreground">{row.note}</span>
            )}
          </span>
          <span className="flex shrink-0 gap-1.5">{row.actions}</span>
        </li>
      ))}
    </ul>
  );
}
