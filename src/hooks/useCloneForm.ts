import { useState, type FormEvent } from 'react';
import type { CloneRequest } from './useClone';

export function useCloneForm(request: CloneRequest, onClone: (parent: string, name: string) => void) {
  const [parent, setParent] = useState(request.parent);
  const [name, setName] = useState(request.repo.split('/')[1]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onClone(parent, name);
  };
  return { parent, setParent, name, setName, submit };
}
