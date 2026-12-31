// Không cho chữ viết cứng lọt vào giao diện: mọi chữ hiển thị phải đi qua t().
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import ts from 'typescript';

// Tên riêng và lệnh, giống nhau ở mọi ngôn ngữ.
const allowed = new Set([
  'GitHub CLI Switch',
  'gh:',
  'git:',
  'gh auth login --web',
  'GitHub CLI',
  'origin',
  'Ctrl K',
  'Tiếng Việt',
  'English',
]);
const attributes = new Set(['title', 'aria-label', 'placeholder', 'alt', 'label']);
const words = /\p{L}{2,}/u;
const vietnamese = /[À-ỹ]/;

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
  );

function hardcoded(file) {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const found = [];
  const report = (text) => !allowed.has(text) && found.push(`${file}: ${text}`);
  const visit = (node) => {
    if (ts.isJsxText(node) && words.test(node.text)) report(node.text.trim());
    else if (ts.isJsxAttribute(node) && attributes.has(node.name.getText())) {
      const value = node.initializer;
      if (value && ts.isStringLiteral(value) && words.test(value.text)) report(value.text);
    } else if (ts.isStringLiteralLike(node) && vietnamese.test(node.text)) report(node.text);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

test('giao diện không có chữ viết cứng', () => {
  assert.deepEqual(
    files('src')
      .filter((f) => f.endsWith('.tsx'))
      .flatMap(hardcoded),
    [],
  );
});

test('bản tiếng Anh không lẫn tiếng Việt', () => {
  const mixed = files('src/locales/en').filter((f) => vietnamese.test(readFileSync(f, 'utf8')));
  assert.deepEqual(mixed, []);
});

test('mọi mã lỗi từ Rust đều có bản dịch', () => {
  const rust = files('src-tauri/src').concat(files('src-tauri/core/src'));
  const keys = rust.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/E:(err\w+)/g)].map((m) => m[1]));
  for (const lang of ['vi', 'en']) {
    const dictionary = Object.assign(
      {},
      ...files(`src/locales/${lang}`).map((f) => JSON.parse(readFileSync(f, 'utf8'))),
    );
    assert.deepEqual(
      keys.filter((key) => !(key in dictionary)),
      [],
      lang,
    );
  }
});
