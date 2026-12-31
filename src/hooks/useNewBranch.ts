import { useState, type FormEvent } from 'react';

/** Ô tạo branch ẩn/hiện ngay trên thanh công cụ; `name` là null khi đang ẩn. */
export function useNewBranch(create: (name: string) => Promise<boolean>) {
  const [name, setName] = useState<string | null>(null);
  const toggle = () => setName(name === null ? '' : null);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (name && (await create(name))) setName(null);
  };
  return { name, setName, toggle, submit };
}
