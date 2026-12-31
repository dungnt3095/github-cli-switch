import type { ReactNode } from 'react';
import { useBranchPicker } from '@/hooks/useBranchPicker';
import { Box, Button, Input, PlainButton, Text } from '@/components/common';
import { cn } from 'cn';
import { Check, ChevronDown, GitBranch } from 'lucide-react';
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
  className?: string;
  /** Thêm mục đầu danh sách để bỏ chọn, ví dụ "tất cả nhánh". */
  all?: { label: string; pick: () => void };
};

export function BranchPicker({ status, disabled, onSwitch, id = 'branch', label, className, all }: Props) {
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
          size="sm"
          aria-label={label && !all ? undefined : t('branch')}
          title={status.branch || undefined}
          disabled={disabled}
          className={cn(
            'max-w-56 min-w-0 data-[state=open]:border-primary data-[state=open]:bg-secondary',
            className,
          )}
        >
          {label ?? (
            <>
              <GitBranch className="text-primary" />
              <Text as="span" truncate>
                {status.branch}
              </Text>
            </>
          )}
          <ChevronDown className="size-3.5 text-muted-foreground" />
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
            {all && !picker.query && (
              <PlainButton
                id={`${id}-all`}
                className="flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left hover:bg-secondary"
                onClick={() => {
                  picker.toggle(false);
                  all.pick();
                }}
              >
                <Text as="span" className="min-w-0 flex-1">
                  {all.label}
                </Text>
                {!status.branch && <Check className="size-3.5 text-primary" />}
              </PlainButton>
            )}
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
