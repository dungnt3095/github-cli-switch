/**
 * Tách diff dạng unified thành từng dòng kèm số dòng cũ và mới.
 * @param {string} text
 */
export function parseDiff(text) {
  /** @type {{ kind: 'hunk' | 'add' | 'del' | 'same', old: number | null, new: number | null, text: string }[]} */
  const lines = [];
  let before = 0;
  let after = 0;
  let inHunk = false;
  let added = 0;
  let removed = 0;
  for (const line of text.split('\n')) {
    const hunk = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)/);
    if (hunk) {
      [before, after, inHunk] = [Number(hunk[1]), Number(hunk[2]), true];
      lines.push({ kind: 'hunk', old: null, new: null, text: line });
    } else if (line.startsWith('diff --git')) {
      inHunk = false;
    } else if (!inHunk || line.startsWith('\\')) {
      continue;
    } else if (line.startsWith('+')) {
      added++;
      lines.push({ kind: 'add', old: null, new: after++, text: line.slice(1) });
    } else if (line.startsWith('-')) {
      removed++;
      lines.push({ kind: 'del', old: before++, new: null, text: line.slice(1) });
    } else if (line.startsWith(' ')) {
      lines.push({ kind: 'same', old: before++, new: after++, text: line.slice(1) });
    }
  }
  return { lines, added, removed };
}
