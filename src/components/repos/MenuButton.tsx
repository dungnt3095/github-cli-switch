import { Check, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type Props<V extends string> = {
  label: string;
  icon: LucideIcon;
  highlight?: boolean;
  options: [V, string][];
  value: V;
  onChange: (value: V) => void;
};

export function MenuButton<V extends string>({
  label,
  icon: Icon,
  highlight,
  options,
  value,
  onChange,
}: Props<V>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={highlight ? 'default' : 'outline'} size="icon-sm" title={label} aria-label={label}>
          <Icon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {options.map(([id, text]) => (
          <DropdownMenuItem key={id} onSelect={() => onChange(id)}>
            <Check className={id === value ? '' : 'invisible'} />
            {text}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
