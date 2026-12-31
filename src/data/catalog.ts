// Danh mục lệnh gh, mỗi nhóm một file JSON.
import actions from './commands/actions.json';
import authConfig from './commands/auth-config.json';
import codespaceAgent from './commands/codespace-agent.json';
import codespaces from './commands/codespaces.json';
import discussions from './commands/discussions.json';
import extensions from './commands/extensions.json';
import gists from './commands/gists.json';
import issues from './commands/issues.json';
import otherTools from './commands/other-tools.json';
import projects from './commands/projects.json';
import pullRequests from './commands/pull-requests.json';
import releases from './commands/releases.json';
import repoSettings from './commands/repo-settings.json';
import repository from './commands/repository.json';
import searchApi from './commands/search-api.json';
import secrets from './commands/secrets.json';

export type CommandGroup = {
  title: { vi: string; en: string };
  items: { cmd: string; vi: string; en: string; danger?: boolean }[];
};

export const REPO_GROUPS: CommandGroup[] = [
  repository,
  pullRequests,
  issues,
  discussions,
  actions,
  secrets,
  releases,
  repoSettings,
  searchApi,
  codespaceAgent,
];

export const GENERAL_GROUPS: CommandGroup[] = [
  authConfig,
  projects,
  gists,
  codespaces,
  extensions,
  otherTools,
];
