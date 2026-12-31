import { useState } from 'react';
import type { GitTab } from '@/components/git/GitView';
import type { Selection } from '@/components/git/types';
import type { Section } from '@/components/layout/NavList';

export type View = {
  section: Section;
  tab: GitTab;
  revision: string;
  selection: Selection | null;
};

const initial: View = { section: 'git', tab: 'history', revision: '', selection: null };

/** Đang xem gì trong repo; đổi repo thì quay về mặc định nhưng giữ mục đang mở. */
export function useView(repo: string | null) {
  const [state, setState] = useState<{ repo: string | null; view: View }>({ repo, view: initial });
  const view = state.repo === repo ? state.view : { ...initial, section: state.view.section };
  const change = (patch: Partial<View>) => setState({ repo, view: { ...view, ...patch } });
  return { view, change };
}
