import { useState } from 'react';
import { readStored, writeStored } from '@/lib/storage';

/** useState nhớ trên máy này. */
export function useStored<V>(key: string, initial: V) {
  const [value, setValue] = useState(() => readStored(key, initial));
  const update = (next: V) => {
    writeStored(key, next);
    setValue(next);
  };
  return [value, update] as const;
}
