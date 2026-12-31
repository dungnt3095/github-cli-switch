import { Copy, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/i18n/useI18n';

type Props = {
  id: string;
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (value: string) => void;
  onCopy: (value: string) => void;
};

export function ProfileField({ id, label, icon: Icon, value, onChange, onCopy }: Props) {
  const { t } = useI18n();
  const copyLabel = `${t('copy')} ${label}`;
  return (
    <div className="mt-2">
      <Label htmlFor={id} className="mb-1 text-xs text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </Label>
      <div className="flex rounded-md border bg-white focus-within:border-ring">
        <Input
          id={id}
          value={value}
          autoComplete="off"
          onChange={(e) => onChange(e.target.value)}
          className="h-8 border-0 shadow-none focus-visible:ring-0"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          title={copyLabel}
          aria-label={copyLabel}
          onClick={() => onCopy(value)}
        >
          <Copy />
        </Button>
      </div>
    </div>
  );
}
