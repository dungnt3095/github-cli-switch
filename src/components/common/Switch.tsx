import { cn } from 'cn';

type Props = { id: string; checked: boolean; label: string; onChange: (checked: boolean) => void };

export function Switch({ id, checked, label, onChange }: Props) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={cn(
        'h-5 w-9 shrink-0 rounded-full p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
        checked ? 'bg-primary' : 'bg-muted-foreground/35',
      )}
      onClick={() => onChange(!checked)}
    >
      <span
        className={cn('block size-4 rounded-full bg-white transition-transform', checked && 'translate-x-4')}
      />
    </button>
  );
}
