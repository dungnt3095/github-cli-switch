import { useState } from 'react';

/** Bản nháp của một form nhỏ. */
export function useForm<T extends object>(initial: T) {
  const [values, setValues] = useState(initial);
  const change = (patch: Partial<T>) => setValues((now) => ({ ...now, ...patch }));
  return { values, change, reset: () => setValues(initial) };
}
