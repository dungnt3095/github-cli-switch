// Đối chiếu danh mục lệnh với bản gh đang cài trên máy.
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { items } from './catalog.mjs';

// CI dùng bản gh của runner nên việc đối chiếu chỉ chạy ở workflow định kỳ (GH_CATALOG_CHECK=1).
const skipInCi = { skip: Boolean(process.env.CI) && !process.env.GH_CATALOG_CHECK };
const gh = (args) => execFileSync('gh', args, { encoding: 'utf8' });
const paths = [...gh(['help', 'reference']).matchAll(/^#{2,4} `?gh ([^`\n]+)/gm)].map((m) =>
  m[1].split(/ [<[{-]/)[0].trim(),
);
const leaves = paths.filter((p) => !paths.some((o) => o.startsWith(`${p} `)));
const commandPath = (cmd) =>
  paths.filter((p) => `${cmd} `.startsWith(`gh ${p} `)).sort((a, b) => b.length - a.length)[0];

test('mọi lệnh gh đều có trong danh mục', skipInCi, () => {
  const covered = new Set(items.map((i) => commandPath(i.cmd)));
  // "co" là alias, "preview" là tính năng thử nghiệm nội bộ, các mục còn lại đứng một mình chỉ in trợ giúp.
  const skip = /^(co$|preview|extension$|codespace$|attestation$|pr <)/;
  assert.deepStrictEqual(
    leaves.filter((p) => !covered.has(p) && !skip.test(p)),
    [],
  );
});

test('lệnh và cờ trong danh mục đều được gh chấp nhận', skipInCi, () => {
  const bad = [];
  for (const { cmd } of items) {
    const path = commandPath(cmd);
    if (!path) {
      bad.push(cmd);
      continue;
    }
    // `extension exec --help` chạy extension tên "--help", nên đọc trợ giúp qua `gh help`.
    const help = gh(['help', ...path.split(' ')]);
    const flags = cmd.replace(/"[^"]*"|<[^>]*>/g, '').match(/(?<=\s)--?[A-Za-z][\w-]*/g) || [];
    for (const f of flags) {
      if (!new RegExp(`(^|[\\s,])${f}([\\s,=]|$)`, 'm').test(help)) bad.push(`${cmd} → ${f}`);
    }
  }
  assert.deepStrictEqual(bad, []);
});
