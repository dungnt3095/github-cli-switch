import { readStored, writeStored } from './storage';
import { createStore } from './store';

export type Snippet = { name: string; text: string };

export const snippets = createStore(readStored<Snippet[]>('snippets', []));

export function saveSnippets(next: Snippet[]) {
  writeStored('snippets', next);
  snippets.set(next);
}
