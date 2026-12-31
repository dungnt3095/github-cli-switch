import { useState, type FormEvent } from 'react';

/** Ô nhập một tên; tạo xong thì xoá trắng. */
export function useNameForm(onSubmit: (value: string) => Promise<boolean>) {
  const [value, setValue] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await onSubmit(value)) setValue('');
  };
  return { value, setValue, submit };
}
