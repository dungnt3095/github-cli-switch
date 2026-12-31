import { CircleCheck, CircleDashed, CircleSlash, CircleX, Loader2 } from 'lucide-react';

/** Biểu tượng cho trạng thái của job hoặc bước. */
export function StatusIcon({ status, conclusion }: { status: string; conclusion: string }) {
  if (conclusion === 'success') return <CircleCheck className="size-4 shrink-0 text-emerald-600" />;
  if (conclusion === 'failure') return <CircleX className="size-4 shrink-0 text-red-600" />;
  if (conclusion === 'skipped' || conclusion === 'cancelled') {
    return <CircleSlash className="size-4 shrink-0 text-muted-foreground" />;
  }
  if (status === 'in_progress') return <Loader2 className="size-4 shrink-0 animate-spin text-amber-600" />;
  return <CircleDashed className="size-4 shrink-0 text-muted-foreground" />;
}
