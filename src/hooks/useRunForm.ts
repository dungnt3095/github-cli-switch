import { useState, type FormEvent } from 'react';
import { placeholders, toArgv } from '@/lib/template.js';
import type { RunRequest } from './useRunner';

/** Điền chỗ trống trong lệnh và chọn thư mục chạy. */
export function useRunForm(request: RunRequest, onRun: (argv: string[], cwd: string) => void) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [cwd, setCwd] = useState(request.cwd);
  const argv = toArgv(request.cmd, Object.fromEntries(Object.entries(values).filter(([, v]) => v)));
  const setValue = (key: string, value: string) => setValues({ ...values, [key]: value });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onRun(argv, cwd);
  };
  return { fields: placeholders(request.cmd), values, setValue, cwd, setCwd, argv, submit };
}
