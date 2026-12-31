import type { ReactNode } from 'react';
import { useBranchPicker } from '@/hooks/useBranchPicker';
import { Box, Button, Input, PlainButton, Text } from '@/components/common';
import { cn } from 'cn';
import { Check, ChevronDown } from 'lucide-react';
import { Popover } from 'radix-ui';
import { useI18n } from '@/i18n/useI18n';
import type { WorkStatus } from '@/lib/api';

type Props = {
  status: WorkStatus;
  disabled: boolean;
  onSwitch: (branch: string) => void;
  /** Mặc định là ô chuyển nhánh; truyền vào để dùng cho việc khác, ví dụ merge. */
  id?: string;
  label?: ReactNode;
};

export function BranchPicker({ status, disabled, onSwitch, id = 'branch', label }: Props) {
  const { t } = useI18n();
  const picker = useBranchPicker(status, onSwitch);
  const { local, remote, active, hidden } = picker;
  const group = (title: string, names: string[], offset: number) =>
    names.length > 0 && (
      <>
        <Box className="px-2 pt-2 pb-1 font-bold text-muted-foreground uppercase">{title}</Box>
        {names.map((name, i) => (
          <PlainButton
            key={name}
            id={`branch-option-${offset + i}`}
            className={cn(
              'flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left',
              offset + i === active && 'bg-secondary',
            )}
            title={name}
            onMouseMove={() => picker.setActive(offset + i)}
            onClick={() => picker.pick(name)}
          >
            <Text as="span" truncate className="min-w-0 flex-1">
              {name}
            </Text>
            {name === status.branch && <Check className="size-3.5 text-primary" />}
          </PlainButton>
        ))}
      </>
    );

  return (
    <Popover.Root open={picker.open} onOpenChange={picker.toggle}>
      <Popover.Trigger asChild>
        <Button
          id={id}
          variant="outline"
          size="xs"
          aria-label={label ? undefined : t('branch')}
          title={label ? undefined : status.branch}
          disabled={disabled}
          className="max-w-48 min-w-0 font-semibold"
        >
          {label ?? (
            <Text as="span" truncate>
              {status.branch}
            </Text>
          )}
          <ChevronDown />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className="z-50 flex max-h-96 w-80 flex-col gap-1 rounded-md border bg-popover p-1.5 text-xs shadow-lg"
        >
          <Input
            type="search"
            value={picker.query}
            placeholder={t('searchBranch')}
            autoComplete="off"
            className="h-7 shrink-0 text-xs"
            onChange={(e) => picker.search(e.target.value)}
            onKeyDown={picker.keys}
          />
          <Box className="min-h-0 overflow-y-auto">
            {group(t('localBranches'), local, 0)}
            {group(t('remoteBranches'), remote, local.length)}
            {picker.empty && (
              <Text tone="muted" className="p-2">
                {t('noBranch')}
              </Text>
            )}
            {hidden > 0 && (
              <Text tone="muted" className="p-2">
                {t('moreBranches', hidden)}
              </Text>
            )}
          </Box>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
