// Quy ước của dự án: không file mã nguồn hay JSON nào quá 150 dòng, và hai ngôn ngữ cùng bộ khoá.
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

test('mọi file không quá 150 dòng', () => {
  const files = ['src', 'test', 'src-tauri/src', 'src-tauri/core/src']
    .flatMap(walk)
    .filter((file) => /\.(tsx?|m?js|json|css|rs)$/.test(file));
  const long = files
    .map((file) => [file, readFileSync(file, 'utf8').trimEnd().split('\n').length])
    .filter(([, lines]) => lines > 150);
  assert.deepStrictEqual(long, []);
});

test('đường dẫn import không đuôi là duy nhất khi bỏ qua chữ hoa, chữ thường', () => {
  const modules = new Map();
  for (const file of walk('src').filter((path) => /\.[jt]sx?$/.test(path))) {
    const key = file.replace(/\.[jt]sx?$/, '').toLowerCase();
    assert.ok(!modules.has(key), `${file} trùng đường dẫn import với ${modules.get(key)}`);
    modules.set(key, file);
  }
});

test('tiếng Anh và tiếng Việt cùng bộ khoá, không khoá nào trùng giữa các file', () => {
  const keys = (lang) =>
    walk(`src/locales/${lang}`)
      .sort()
      .flatMap((file) => Object.keys(JSON.parse(readFileSync(file, 'utf8'))));
  assert.deepStrictEqual(keys('en'), keys('vi'));
  assert.strictEqual(new Set(keys('vi')).size, keys('vi').length);
});
