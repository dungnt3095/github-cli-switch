import enAccounts from '@/locales/en/accounts.json';
import enCommands from '@/locales/en/commands.json';
import enCommon from '@/locales/en/common.json';
import enCreate from '@/locales/en/create.json';
import enErrors from '@/locales/en/errors.json';
import enRepos from '@/locales/en/repos.json';
import enTerminal from '@/locales/en/terminal.json';
import enUpdate from '@/locales/en/update.json';
import enWork from '@/locales/en/work.json';
import viAccounts from '@/locales/vi/accounts.json';
import viCommands from '@/locales/vi/commands.json';
import viCommon from '@/locales/vi/common.json';
import viCreate from '@/locales/vi/create.json';
import viErrors from '@/locales/vi/errors.json';
import viRepos from '@/locales/vi/repos.json';
import viTerminal from '@/locales/vi/terminal.json';
import viUpdate from '@/locales/vi/update.json';
import viWork from '@/locales/vi/work.json';

// Bản tiếng Việt là chuẩn: TypeScript bắt bản tiếng Anh phải có đủ mọi khoá.
const vi = {
  ...viCommon,
  ...viAccounts,
  ...viRepos,
  ...viCommands,
  ...viTerminal,
  ...viCreate,
  ...viErrors,
  ...viWork,
  ...viUpdate,
};
const en: typeof vi = {
  ...enCommon,
  ...enAccounts,
  ...enRepos,
  ...enCommands,
  ...enTerminal,
  ...enCreate,
  ...enErrors,
  ...enWork,
  ...enUpdate,
};

export const dictionaries = { vi, en };
export type Lang = keyof typeof dictionaries;
export type Key = keyof typeof vi;
