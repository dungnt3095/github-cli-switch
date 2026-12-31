import { readStored, writeStored } from './storage';
import { createStore } from './store';

export type SwitchRule = { folder: string; login: string; enabled: boolean };

export const switchRules = createStore(readStored<SwitchRule[]>('switchRules', []));

export function saveRules(next: SwitchRule[]) {
  writeStored('switchRules', next);
  switchRules.set(next);
}
