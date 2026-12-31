// Thói quen thao tác git người dùng chọn ở trang Cài đặt, nhớ trên máy này.
import { createStore } from './store';
import { readStored, writeStored } from './storage';

export type Prefs = {
  pullRebase: boolean;
  stashOnSwitch: boolean;
  confirmPush: boolean;
  /** Phút giữa hai lần tự fetch, 0 là tắt. */
  fetchMinutes: number;
};

const defaults: Prefs = { pullRebase: false, stashOnSwitch: false, confirmPush: false, fetchMinutes: 0 };

export const prefs = createStore<Prefs>({ ...defaults, ...readStored<Partial<Prefs>>('prefs', {}) });

export const setPrefs = (patch: Partial<Prefs>) => {
  const next = { ...prefs.get(), ...patch };
  writeStored('prefs', next);
  prefs.set(next);
};
