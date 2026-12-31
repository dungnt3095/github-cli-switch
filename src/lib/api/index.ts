// Cầu nối giao diện với backend Rust.
import { accountsApi } from './accounts';
import { systemApi } from './system';
import { terminalApi } from './terminal';

export const api = { ...accountsApi, ...systemApi, ...terminalApi };
export type * from './types';
