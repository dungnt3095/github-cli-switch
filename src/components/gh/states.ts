import type { Key } from '@/i18n/dictionaries';

export const runningStates = ['in_progress', 'queued', 'waiting', 'pending', 'requested'];

export const stateKeys: Record<string, Key> = {
  success: 'stateSuccess',
  failure: 'stateFailure',
  cancelled: 'stateCancelled',
  skipped: 'stateSkipped',
  in_progress: 'stateRunning',
  queued: 'stateQueued',
  waiting: 'stateQueued',
  pending: 'stateQueued',
  requested: 'stateQueued',
  open: 'stateOpen',
  closed: 'stateClosed',
  merged: 'stateMerged',
  draft: 'stateDraft',
};

export const tone = (state: string) => {
  if (state === 'open' || state === 'success') return 'text-emerald-700';
  if (['failure', 'cancelled', 'closed'].includes(state)) return 'text-red-700';
  return runningStates.includes(state) ? 'text-amber-700' : '';
};
