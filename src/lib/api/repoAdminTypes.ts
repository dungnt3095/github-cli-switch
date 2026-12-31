export type Reviewer = { type: string; id: number };

export type AdminRead =
  | { kind: 'teams' | 'environments' | 'rulesets' | 'keys' | 'hooks' | 'actions' | 'pages' | 'security' }
  | { kind: 'branchPolicies' | 'deployments'; env: string }
  | { kind: 'user'; name: string }
  | { kind: 'protection' | 'branchRules'; branch: string };

export type AdminWrite =
  | { kind: 'addKey'; title: string; key: string; readOnly: boolean }
  | { kind: 'deleteKey' | 'deleteHook' | 'pingHook'; id: number }
  | { kind: 'addHook'; url: string; secret: string; allEvents: boolean }
  | { kind: 'protect'; branch: string; reviews: number | null; enforceAdmins: boolean }
  | { kind: 'unprotect'; branch: string }
  | { kind: 'enforceAdmins'; branch: string; on: boolean }
  | { kind: 'reviews'; branch: string; count: number }
  | { kind: 'disableReviews'; branch: string }
  | {
      kind: 'envRules';
      env: string;
      waitTimer: number;
      reviewers: Reviewer[];
      selfReview: boolean;
      branches: string;
    }
  | { kind: 'addBranchPolicy'; env: string; name: string }
  | { kind: 'deleteBranchPolicy'; env: string; id: number }
  | { kind: 'actionsEnabled'; enabled: boolean; allowed: string }
  | { kind: 'workflow'; permissions: string; approve: boolean }
  | { kind: 'enablePages'; branch: string; path: string }
  | { kind: 'disablePages' }
  | { kind: 'alerts' | 'fixes' | 'secretScanning'; on: boolean };

export type LocalSettings = { name: string; email: string; remotes: { name: string; url: string }[] };

export type Team = { name: string; slug: string; permission: string };
export type Environment = {
  name: string;
  protection_rules?: {
    type: string;
    wait_timer?: number;
    prevent_self_review?: boolean;
    reviewers?: { type: string; reviewer: { id: number; login?: string; name?: string } }[];
  }[];
  deployment_branch_policy: { protected_branches: boolean; custom_branch_policies: boolean } | null;
};
export type BranchPolicy = { id: number; name: string };
export type Deployment = {
  id: number;
  ref: string;
  sha: string;
  created_at: string;
  description: string | null;
  creator: { login: string } | null;
  latest: { state: string; log_url?: string } | null;
};
export type Protection = {
  required_pull_request_reviews?: { required_approving_review_count: number };
  required_status_checks?: { contexts: string[] };
  enforce_admins: { enabled: boolean };
  allow_force_pushes?: { enabled: boolean };
};
export type Ruleset = { id: number; name: string; enforcement: string };
export type DeployKey = { id: number; title: string; key: string; read_only: boolean };
export type Hook = { id: number; active: boolean; events: string[]; config: { url: string } };
export type ActionsConfig = {
  enabled: boolean;
  allowed_actions?: string;
  workflow: { default_workflow_permissions: string; can_approve_pull_request_reviews: boolean } | null;
};
export type Pages = { html_url: string; source?: { branch: string; path: string } };
export type Security = { alerts: boolean; fixes: boolean; scanning: string | null };
