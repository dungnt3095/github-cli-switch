import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Props = {
  placeholder: string;
  label: string;
  required?: boolean;
  onSubmit: (value: string) => Promise<boolean>;
};

/** Ô nhập tên kèm nút tạo. */
export function NameForm({ placeholder, label, required = true, onSubmit }: Props) {
  const [value, setValue] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await onSubmit(value)) setValue('');
  };
  return (
    <form onSubmit={submit} className="flex shrink-0 gap-2">
      <Input
        required={required}
        autoComplete="off"
        placeholder={placeholder}
        className="h-8 bg-white"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <Button type="submit" size="sm">
        <Plus />
        {label}
      </Button>
    </form>
  );
}
