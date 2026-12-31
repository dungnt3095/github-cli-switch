import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

// Chạy hook bằng React thật với API Tauri giả, trong hồ sơ trình duyệt tạm.
test('ghi chú giữ nháp khi có xung đột và bỏ kết quả từ thư mục cũ', async (t) => {
  const chrome = [process.env.CHROME_BIN, 'google-chrome', 'chromium', 'chromium-browser'].find(
    (bin) => bin && spawnSync(bin, ['--version']).status === 0,
  );
  if (!chrome) return t.skip('Cần Chrome hoặc Chromium (CHROME_BIN)');
  const dir = mkdtempSync(join(tmpdir(), 'switch-notes-'));
  t.after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
  await build({
    logLevel: 'error',
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: {
      outDir: dir,
      emptyOutDir: false,
      lib: {
        entry: 'test/fixtures/notes.tsx',
        name: 'NotesTest',
        formats: ['iife'],
        fileName: () => 'test.js',
      },
    },
  });
  const page = join(dir, 'index.html');
  writeFileSync(
    page,
    `<!doctype html><meta charset="utf-8"><body>
    <script>window.onerror = (message) => { document.body.textContent = message }</script>
    <script src="test.js"></script>`,
  );
  const html = execFileSync(
    chrome,
    [
      '--headless',
      '--disable-gpu',
      `--user-data-dir=${join(dir, 'profile')}`,
      '--virtual-time-budget=5000',
      '--dump-dom',
      pathToFileURL(page).href,
    ],
    { encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  assert.match(html, /<body>passed<\/body>/, html);
});
