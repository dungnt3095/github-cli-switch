import test from 'node:test';
import { runInBrowser } from './browser.mjs';

test('quyền tài khoản, khoá công khai, lưu hồ sơ và chuyển tài khoản', (t) => runInBrowser(t, 'personal'));

test('số PR và issue theo đúng danh sách sau khi tải lại và đổi tài khoản', (t) => runInBrowser(t, 'mine'));
