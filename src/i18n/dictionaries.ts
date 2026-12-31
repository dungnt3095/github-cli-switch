import enAccounts from '@/locales/en/accounts.json';
import enCommands from '@/locales/en/commands.json';
import enCommon from '@/locales/en/common.json';
import enCreate from '@/locales/en/create.json';
import enErrors from '@/locales/en/errors.json';
import enRepos from '@/locales/en/repos.json';
import enTerminal from '@/locales/en/terminal.json';
import viAccounts from '@/locales/vi/accounts.json';
import viCommands from '@/locales/vi/commands.json';
import viCommon from '@/locales/vi/common.json';
import viCreate from '@/locales/vi/create.json';
import viErrors from '@/locales/vi/errors.json';
import viRepos from '@/locales/vi/repos.json';
import viTerminal from '@/locales/vi/terminal.json';

// Bản tiếng Việt là chuẩn: TypeScript bắt bản tiếng Anh phải có đủ mọi khoá.
const vi = { ...viCommon, ...viAccounts, ...viRepos, ...viCommands, ...viTerminal, ...viCreate, ...viErrors };
const en: typeof vi = {
  ...enCommon,
  ...enAccounts,
  ...enRepos,
  ...enCommands,
  ...enTerminal,
  ...enCreate,
  ...enErrors,
};

export const dictionaries = { vi, en };
export type Lang = keyof typeof dictionaries;
export type Key = keyof typeof vi;
