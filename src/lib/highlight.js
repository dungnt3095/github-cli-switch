import { common, createLowlight } from 'lowlight';

const lowlight = createLowlight(common);

/** @typedef {{ text: string, className: string }} Token */

/**
 * Tô màu rồi cắt theo dòng, để mỗi dòng có số thứ tự riêng. Không biết ngôn ngữ thì để chữ thường.
 * @returns {Token[][]}
 */
export function highlightLines(/** @type {string} */ path, /** @type {string} */ text) {
  const name = path.split('/').pop() ?? '';
  const language = name.slice(name.lastIndexOf('.') + 1).toLowerCase();
  const source = text.replace(/\r\n/g, '\n').replace(/\n$/, '');
  /** @type {Token[][]} */
  const lines = [[]];
  const add = (/** @type {string} */ value, /** @type {string} */ className) => {
    value.split('\n').forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, className });
    });
  };
  const walk = (/** @type {any} */ node, /** @type {string} */ className) => {
    if (node.type === 'text') return add(node.value, className);
    const own = node.properties?.className?.join(' ') ?? className;
    for (const child of node.children) walk(child, own);
  };
  if (lowlight.registered(language)) walk(lowlight.highlight(language, source), '');
  else add(source, '');
  return lines;
}
