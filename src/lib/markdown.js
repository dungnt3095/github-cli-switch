/**
 * Thao tác của thanh công cụ soạn markdown trên đoạn đang bôi đen.
 *
 * @typedef {'heading'|'bold'|'italic'|'strike'|'code'|'link'|'bullet'|'number'|'task'|'quote'|'table'} MarkAction
 */
const wraps = {
  bold: ['**', '**'],
  italic: ['_', '_'],
  strike: ['~~', '~~'],
  code: ['`', '`'],
  link: ['[', '](https://)'],
};
const prefixes = { heading: '## ', bullet: '- ', number: '1. ', task: '- [ ] ', quote: '> ' };
const table = '| A | B |\n| --- | --- |\n|  |  |\n';

/**
 * @param {string} text
 * @param {number} start
 * @param {number} end
 * @param {MarkAction} action
 */
export function applyMark(text, start, end, action) {
  const replace = (from, to, value, selectFrom, selectTo) => ({
    text: text.slice(0, from) + value + text.slice(to),
    start: selectFrom,
    end: selectTo,
  });
  if (action in wraps) {
    const [open, close] = wraps[action];
    return replace(start, end, open + text.slice(start, end) + close, start + open.length, end + open.length);
  }
  // Các kiểu đầu dòng áp cho mọi dòng được bôi đen.
  const lineStart = text.lastIndexOf('\n', start - 1) + 1;
  if (action === 'table') {
    const value = (start > lineStart ? '\n' : '') + table;
    return replace(start, end, value, start + value.length, start + value.length);
  }
  const prefix = prefixes[action];
  const value = text
    .slice(lineStart, end)
    .split('\n')
    .map((line) => prefix + line)
    .join('\n');
  return replace(lineStart, end, value, start + prefix.length, lineStart + value.length);
}

/** Tên file từ tiêu đề: bỏ ký tự hệ điều hành không cho phép. Rỗng nếu không còn gì. */
export function noteFileName(title) {
  // Ký tự điều khiển và ký tự hệ điều hành cấm thì đổi thành gạch ngang.
  const name = [...title]
    .map((c) => (c < ' ' || '\\/<>:"|?*'.includes(c) ? '-' : c))
    .join('')
    .replace(/^[.\s]+/, '')
    .slice(0, 60)
    .trim();
  return name ? `${name}.md` : '';
}
