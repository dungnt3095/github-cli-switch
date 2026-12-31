// Xử lý lệnh mẫu: {repo} = owner/tên, {owner} = chủ repo, <...> = phần người dùng tự điền.
import PLACEHOLDER_EN from '../data/placeholders.json' with { type: 'json' };

const PLACEHOLDER = /<[^<>]+>/g;

/**
 * Điền tên repo và đổi chỗ trống sang ngôn ngữ đang chọn.
 * @param {string} cmd
 * @param {string} fullName
 * @param {string} [lang]
 */
export function fill(cmd, fullName, lang = 'vi') {
  const [owner] = fullName.split('/');
  const names = /** @type {Record<string, string>} */ (PLACEHOLDER_EN);
  const localized =
    lang === 'vi' ? cmd : cmd.replace(PLACEHOLDER, (p) => `<${names[p.slice(1, -1)] ?? p.slice(1, -1)}>`);
  return localized.replaceAll('{repo}', fullName).replaceAll('{owner}', owner);
}

/** Tách lệnh mẫu thành từng tham số; phần trong ngoặc kép là một tham số.
 * @param {string} cmd */
const tokens = (cmd) => (cmd.match(/"[^"]*"|\S+/g) || []).map((t) => t.replace(/^"(.*)"$/, '$1'));

/** @param {string} cmd */
export const placeholders = (cmd) => [...new Set(tokens(cmd).flatMap((t) => t.match(PLACEHOLDER) || []))];

/**
 * Thay giá trị sau khi đã tách, nên giá trị có dấu cách hay dấu nháy vẫn là đúng một tham số.
 * @param {string} cmd
 * @param {Record<string, string>} values
 */
export const toArgv = (cmd, values) => tokens(cmd).map((t) => t.replace(PLACEHOLDER, (p) => values[p] ?? p));
