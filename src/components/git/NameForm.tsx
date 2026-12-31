import { useNameForm } from '@/hooks/useNameForm';
import { Button, Flex, Input } from '@/components/common';
import { Plus } from 'lucide-react';

type Props = {
  placeholder: string;
  label: string;
  required?: boolean;
  onSubmit: (value: string) => Promise<boolean>;
};

/** Ô nhập tên kèm nút tạo. */
export function NameForm({ placeholder, label, required = true, onSubmit }: Props) {
  const { value, setValue, submit } = useNameForm(onSubmit);
  return (
    <Flex as="form" gap={2} onSubmit={submit} className="shrink-0">
      <Input
        required={required}
        autoComplete="off"
        placeholder={placeholder}
        className="h-8 bg-popover"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <Button type="submit" size="sm">
        <Plus />
        {label}
      </Button>
    </Flex>
  );
}
