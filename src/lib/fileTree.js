/**
 * @typedef {{ name: string, path: string, dir: boolean, depth: number }} Row
 * @typedef {{ name: string, path: string, children: Map<string, Node> | null }} Node
 */

/** Gom danh sách đường dẫn thành cây. */
export function buildTree(/** @type {string[]} */ files) {
  /** @type {Map<string, Node>} */
  const root = new Map();
  for (const file of files) {
    const parts = file.split('/');
    let level = root;
    parts.forEach((name, i) => {
      const last = i === parts.length - 1;
      let node = level.get(name);
      if (!node) {
        const path = parts.slice(0, i + 1).join('/');
        node = { name, path, children: last ? null : new Map() };
        level.set(name, node);
      }
      if (node.children) level = node.children;
    });
  }
  return root;
}

/** Các dòng đang hiện: thư mục đứng trước file, chỉ mở những thư mục trong `open`. */
export function treeRows(/** @type {Map<string, Node>} */ tree, /** @type {Set<string>} */ open, depth = 0) {
  /** @type {Row[]} */
  const rows = [];
  const nodes = [...tree.values()].sort(
    (a, b) => Number(!a.children) - Number(!b.children) || a.name.localeCompare(b.name),
  );
  for (const { name, path, children } of nodes) {
    rows.push({ name, path, depth, dir: Boolean(children) });
    if (children && open.has(path)) rows.push(...treeRows(children, open, depth + 1));
  }
  return rows;
}

/** Mọi thư mục chứa file này, để mở sẵn tới nó. */
export function parentsOf(/** @type {string} */ path) {
  const parts = path.split('/').slice(0, -1);
  return parts.map((_, i) => parts.slice(0, i + 1).join('/'));
}
