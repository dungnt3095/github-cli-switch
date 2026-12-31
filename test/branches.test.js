import assert from 'node:assert/strict';
import test from 'node:test';
import { filterBranches } from '../src/lib/branches.js';

test('branch search matches every word, ignoring case', () => {
  const found = filterBranches(['main', 'feat/10868-tags-base'], ['Feat/Tags-UI'], 'tags FEAT');
  assert.deepEqual(found, { local: ['feat/10868-tags-base'], remote: ['Feat/Tags-UI'], hidden: 0 });
});

test('branch search caps the rows and counts the rest', () => {
  const found = filterBranches(['a', 'b'], ['c', 'd'], '', 3);
  assert.deepEqual(found, { local: ['a', 'b'], remote: ['c'], hidden: 1 });
});
