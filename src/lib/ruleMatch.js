// Luật tự chuyển tài khoản theo thư mục: luật có đường dẫn dài nhất khớp thì thắng.

const clean = (path, home) =>
  path
    .trim()
    .replace(/^~(?=$|[\\/])/, home)
    .replace(/\\/g, '/')
    .replace(/\/\*?$/, '')
    .replace(/\/+$/, '');

/**
 * @template {{ folder: string, enabled: boolean }} R
 * @param {R[]} rules
 * @param {string} folder
 * @param {string} home
 * @returns {R | null}
 */
export function matchRule(rules, folder, home) {
  const dir = clean(folder, home);
  let best = null;
  let length = 0;
  for (const rule of rules) {
    const root = clean(rule.folder, home);
    const inside = root && (dir === root || dir.startsWith(`${root}/`));
    if (rule.enabled && inside && root.length > length) [best, length] = [rule, root.length];
  }
  return best;
}
