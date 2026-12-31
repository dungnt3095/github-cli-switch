import { useState, type KeyboardEvent } from 'react';
import type { WorkStatus } from '@/lib/api';
import { filterBranches } from '@/lib/branches.js';

/** Ô chọn branch: mở/đóng, lọc theo từ khoá và di chuyển bằng phím. */
export function useBranchPicker(status: WorkStatus, onSwitch: (branch: string) => void) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const { local, remote, hidden } = filterBranches(status.branches, status.remoteBranches, query);
  const matches = [...local, ...remote];

  const toggle = (next: boolean) => {
    setOpen(next);
    setQuery('');
    setActive(0);
  };
  const search = (text: string) => {
    setQuery(text);
    setActive(0);
  };
  const pick = (branch: string) => {
    toggle(false);
    if (branch !== status.branch) onSwitch(branch);
  };
  const keys = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (step) {
      e.preventDefault();
      const next = Math.min(Math.max(active + step, 0), matches.length - 1);
      setActive(next);
      document.getElementById(`branch-option-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && matches[active]) pick(matches[active]);
  };
  const empty = matches.length === 0;

  return { open, toggle, query, search, active, setActive, local, remote, hidden, empty, pick, keys };
}
