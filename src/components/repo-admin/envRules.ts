import type { Environment } from '@/lib/api';

/** Gom các luật GitHub trả về thành dạng form sửa được. */
export function rulesOf(env: Environment) {
  const rules = env.protection_rules ?? [];
  const review = rules.find((r) => r.type === 'required_reviewers');
  const policy = env.deployment_branch_policy;
  return {
    waitTimer: rules.find((r) => r.type === 'wait_timer')?.wait_timer ?? 0,
    selfReview: !review?.prevent_self_review,
    branches: !policy ? 'all' : policy.protected_branches ? 'protected' : 'custom',
    reviewers: (review?.reviewers ?? []).map(({ type, reviewer }) => ({
      type,
      id: reviewer.id,
      name: reviewer.login ?? reviewer.name ?? String(reviewer.id),
    })),
  };
}

export const branchChoices = {
  all: 'branchesAll',
  protected: 'branchesProtected',
  custom: 'branchesCustom',
} as const;
