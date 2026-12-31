import assert from 'node:assert';
import test from 'node:test';
import { buildTree, parentsOf, treeRows } from '../src/lib/fileTree.js';
import { highlightLines } from '../src/lib/highlight.js';

test('cây file: thư mục đứng trước, chỉ hiện thư mục đang mở', () => {
  const tree = buildTree(['b.txt', 'src/lib/a.js', 'src/main.js']);
  assert.deepStrictEqual(
    treeRows(tree, new Set()).map((row) => row.path),
    ['src', 'b.txt'],
  );
  assert.deepStrictEqual(
    treeRows(tree, new Set(parentsOf('src/lib/a.js'))).map((row) => [row.path, row.depth]),
    [
      ['src', 0],
      ['src/lib', 1],
      ['src/lib/a.js', 2],
      ['src/main.js', 1],
      ['b.txt', 0],
    ],
  );
});

test('tô màu giữ nguyên nội dung từng dòng, kể cả chú thích nhiều dòng', () => {
  const source = 'const a = 1; /* một\r\nhai */\n\nreturn a;\n';
  const lines = highlightLines('x/y.ts', source);
  assert.deepStrictEqual(
    lines.map((line) => line.map((token) => token.text).join('')),
    ['const a = 1; /* một', 'hai */', '', 'return a;'],
  );
  assert.strictEqual(lines[1][0].className, 'hljs-comment');
  assert.deepStrictEqual(highlightLines('LICENSE', 'a'), [[{ text: 'a', className: '' }]]);
});
