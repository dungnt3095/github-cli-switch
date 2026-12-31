import test from 'node:test';
import { runInBrowser } from './browser.mjs';

test('ghi chú giữ nháp khi có xung đột và bỏ kết quả từ thư mục cũ', (t) => runInBrowser(t, 'notes'));
