import enAccount from '@/locales/en/account.json';
import enAccounts from '@/locales/en/accounts.json';
import enApp from '@/locales/en/app.json';
import enCode from '@/locales/en/code.json';
import enCommands from '@/locales/en/commands.json';
import enCommon from '@/locales/en/common.json';
import enCreate from '@/locales/en/create.json';
import enErrors from '@/locales/en/errors.json';
import enNotes from '@/locales/en/notes.json';
import enPersonal from '@/locales/en/personal.json';
import enRepoAdmin from '@/locales/en/repoAdmin.json';
import enRepoPages from '@/locales/en/repoPages.json';
import enRepos from '@/locales/en/repos.json';
import enSettings from '@/locales/en/settings.json';
import enTerminal from '@/locales/en/terminal.json';
import enUpdate from '@/locales/en/update.json';
import enWork from '@/locales/en/work.json';
import enWorkspace from '@/locales/en/workspace.json';
import viAccount from '@/locales/vi/account.json';
import viAccounts from '@/locales/vi/accounts.json';
import viApp from '@/locales/vi/app.json';
import viCode from '@/locales/vi/code.json';
import viCommands from '@/locales/vi/commands.json';
import viCommon from '@/locales/vi/common.json';
import viCreate from '@/locales/vi/create.json';
import viErrors from '@/locales/vi/errors.json';
import viNotes from '@/locales/vi/notes.json';
import viPersonal from '@/locales/vi/personal.json';
import viRepoAdmin from '@/locales/vi/repoAdmin.json';
import viRepoPages from '@/locales/vi/repoPages.json';
import viRepos from '@/locales/vi/repos.json';
import viSettings from '@/locales/vi/settings.json';
import viTerminal from '@/locales/vi/terminal.json';
import viUpdate from '@/locales/vi/update.json';
import viWork from '@/locales/vi/work.json';
import viWorkspace from '@/locales/vi/workspace.json';

// Bản tiếng Việt là chuẩn: TypeScript bắt bản tiếng Anh phải có đủ mọi khoá.
const vi = {
  ...viCommon,
  ...viApp,
  ...viAccounts,
  ...viAccount,
  ...viWorkspace,
  ...viRepos,
  ...viPersonal,
  ...viRepoAdmin,
  ...viRepoPages,
  ...viCommands,
  ...viTerminal,
  ...viCreate,
  ...viErrors,
  ...viWork,
  ...viUpdate,
  ...viNotes,
  ...viCode,
  ...viSettings,
};
const en: typeof vi = {
  ...enCommon,
  ...enApp,
  ...enAccounts,
  ...enAccount,
  ...enWorkspace,
  ...enRepos,
  ...enPersonal,
  ...enRepoAdmin,
  ...enRepoPages,
  ...enCommands,
  ...enTerminal,
  ...enCreate,
  ...enErrors,
  ...enWork,
  ...enUpdate,
  ...enNotes,
  ...enCode,
  ...enSettings,
};

export const dictionaries = { vi, en };
export type Lang = keyof typeof dictionaries;
export type Key = keyof typeof vi;
