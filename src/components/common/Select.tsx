import { cn } from 'cn';
import { Check, ChevronDown } from 'lucide-react';
import { Select as Primitive } from 'radix-ui';

type Props = {
  id?: string;
  'aria-label'?: string;
  className?: string;
  value: string;
  /** Từng cặp [giá trị, chữ hiển thị]. */
  options: [string, string][];
  onChange: (value: string) => void;
};

// Radix không cho giá trị rỗng, nên đổi qua lại với một chuỗi thay thế.
const EMPTY = '\u0000';

/** Ô chọn tự vẽ: <select> của hệ thống trên Linux mang kiểu GTK, lệch với app. */
export function Select({ value, options, onChange, className, ...props }: Props) {
  return (
    <Primitive.Root value={value || EMPTY} onValueChange={(v) => onChange(v === EMPTY ? '' : v)}>
      <Primitive.Trigger
        {...props}
        className={cn(
          'flex items-center justify-between gap-1 rounded-md border bg-popover px-2 text-sm outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring/50 [&>span:first-child]:truncate',
          className,
        )}
      >
        <Primitive.Value />
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          position="popper"
          sideOffset={4}
          className="z-50 max-h-[min(18rem,var(--radix-select-content-available-height))] max-w-80 min-w-(--radix-select-trigger-width) overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
        >
          <Primitive.Viewport>
            {options.map(([key, label]) => (
              <Primitive.Item
                key={key}
                value={key || EMPTY}
                title={label}
                className="relative flex cursor-default items-center rounded-sm py-1.5 pr-7 pl-2 text-xs outline-none select-none data-[highlighted]:bg-secondary data-[state=checked]:font-semibold data-[state=checked]:text-primary"
              >
                <span className="truncate">
                  <Primitive.ItemText>{label}</Primitive.ItemText>
                </span>
                <Primitive.ItemIndicator className="absolute right-2">
                  <Check className="size-3.5" />
                </Primitive.ItemIndicator>
              </Primitive.Item>
            ))}
          </Primitive.Viewport>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
