import test from 'node:test';
import { runInBrowser } from './browser.mjs';

test('Git dùng đúng tài khoản, quyền và nhánh sau khi tự chuyển', (t) => runInBrowser(t, 'gitAccess'));
