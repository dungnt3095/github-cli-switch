import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDiff } from '../src/lib/diff.js';
import { layoutGraph } from '../src/lib/graph.js';

const commit = (hash, ...parents) => ({ hash, parents });

test('lịch sử thẳng nằm trong một cột', () => {
  const { rows, width } = layoutGraph([commit('c', 'b'), commit('b', 'a'), commit('a')]);
  assert.equal(width, 1);
  assert.deepEqual(
    rows.map((r) => r.col),
    [0, 0, 0],
  );
  assert.deepEqual(rows[2], { col: 0, top: [[0, 0]], bottom: [] });
});

test('merge tách thêm cột rồi nhập lại ở commit chung', () => {
  const { rows, width } = layoutGraph([
    commit('m', 'a', 'b'),
    commit('b', 'r'),
    commit('a', 'r'),
    commit('r'),
  ]);
  assert.equal(width, 2);
  assert.deepEqual(
    rows.map((r) => r.col),
    [0, 1, 0, 0],
  );
  assert.deepEqual(rows[0].bottom, [
    [0, 0],
    [0, 1],
  ]);
  // Cha chung được kéo về cột trái.
  assert.deepEqual(rows[2].bottom, [
    [1, 0],
    [0, 0],
  ]);
  assert.deepEqual(rows[3].top, [[0, 0]]);
});

test('diff có số dòng cũ và mới', () => {
  const diff = 'diff --git a/x b/x\n--- a/x\n+++ b/x\n@@ -3,2 +3,2 @@ fn\n same\n-old\n+new\n';
  const { lines, added, removed } = parseDiff(diff);
  assert.deepEqual([added, removed], [1, 1]);
  assert.deepEqual(
    lines.map((l) => [l.kind, l.old, l.new]),
    [
      ['hunk', null, null],
      ['same', 3, 3],
      ['del', 4, null],
      ['add', null, 4],
    ],
  );
});
