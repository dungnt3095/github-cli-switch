import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchRule } from '../src/lib/ruleMatch.js';

const rule = (folder, login, enabled = true) => ({ folder, login, enabled });

test('luật theo thư mục: khớp đúng cấp, ưu tiên đường dẫn dài hơn', () => {
  const rules = [rule('~/work/*', 'a'), rule('~/work/acme/', 'b'), rule('/srv', 'c', false)];
  const who = (dir) => matchRule(rules, dir, '/home/u')?.login ?? null;
  assert.equal(who('/home/u/work/x'), 'a');
  assert.equal(who('/home/u/work/acme/app'), 'b');
  assert.equal(who('/home/u/workshop'), null);
  assert.equal(who('/srv/app'), null);
  assert.equal(matchRule([rule('C:\\code', 'w')], 'C:\\code\\app', '')?.login, 'w');
});
