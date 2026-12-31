import assert from 'node:assert';
import test from 'node:test';
import { fill, placeholders, toArgv } from '../src/lib/template.js';
import { items } from './catalog.mjs';

test('tách tham số và điền chỗ trống', () => {
  const cmd = 'gh pr comment <số> -R acme/web --body "<nội dung>"';
  assert.deepStrictEqual(placeholders(cmd), ['<số>', '<nội dung>']);
  assert.deepStrictEqual(toArgv(cmd, { '<số>': '7', '<nội dung>': 'ok "nhé"; rm -rf /' }), [
    'gh',
    'pr',
    'comment',
    '7',
    '-R',
    'acme/web',
    '--body',
    'ok "nhé"; rm -rf /',
  ]);
  const port = toArgv('gh codespace ports forward <remote>:<local>', { '<remote>': '80', '<local>': '8080' });
  assert.strictEqual(port.at(-1), '80:8080');
});

test('điền tên repo', () => {
  const cmd = 'gh repo list {owner}; gh pr list -R {repo}';
  assert.strictEqual(fill(cmd, 'acme/web'), 'gh repo list acme; gh pr list -R acme/web');
});

test('mọi lệnh có mô tả hai thứ tiếng và chỗ trống nào cũng dịch được', () => {
  for (const item of items) {
    assert.ok(item.vi && item.en, item.cmd);
    // eslint-disable-next-line no-control-regex
    assert.doesNotMatch(fill(item.cmd, 'a/b', 'en'), /[^\x00-\x7f]/, item.cmd);
  }
});
