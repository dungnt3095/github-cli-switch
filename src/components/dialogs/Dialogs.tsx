import type { useClone } from '@/hooks/useClone';
import type { useCreateRepo } from '@/hooks/useCreateRepo';
import type { Fail } from '@/hooks/useNotify';
import type { useRemove } from '@/hooks/useRemove';
import type { useRunner } from '@/hooks/useRunner';
import { CloneDialog } from './CloneDialog';
import { ConfirmDialog } from './ConfirmDialog';
import { CreateRepoDialog } from './CreateRepoDialog';
import { RunDialog } from './RunDialog';

type Props = {
  runner: ReturnType<typeof useRunner>;
  clone: ReturnType<typeof useClone>;
  remove: ReturnType<typeof useRemove>;
  create: ReturnType<typeof useCreateRepo>;
  fail: Fail;
};

export function Dialogs({ runner, clone, remove, create, fail }: Props) {
  return (
    <>
      {runner.request && (
        <RunDialog request={runner.request} onClose={runner.cancel} onRun={runner.run} fail={fail} />
      )}
      {clone.request && (
        <CloneDialog request={clone.request} onClose={clone.cancel} onClone={clone.clone} fail={fail} />
      )}
      {remove.request && (
        <ConfirmDialog request={remove.request} onClose={remove.cancel} onConfirm={remove.confirm} />
      )}
      {create.request && (
        <CreateRepoDialog
          request={create.request}
          onClose={create.cancel}
          onCreate={create.create}
          fail={fail}
        />
      )}
    </>
  );
}
