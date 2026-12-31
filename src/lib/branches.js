/**
 * Lọc branch theo từ khoá: mọi từ đều phải xuất hiện, không phân biệt hoa thường.
 * Chỉ trả về tối đa `limit` dòng để repo có hàng nghìn branch vẫn mở nhanh.
 *
 * @param {string[]} local
 * @param {string[]} remote
 * @param {string} query
 * @param {number} [limit]
 */
export function filterBranches(local, remote, query, limit = 200) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (name) => words.every((word) => name.toLowerCase().includes(word));
  const foundLocal = local.filter(match);
  const foundRemote = remote.filter(match);
  const shownLocal = foundLocal.slice(0, limit);
  const shownRemote = foundRemote.slice(0, limit - shownLocal.length);
  return {
    local: shownLocal,
    remote: shownRemote,
    hidden: foundLocal.length + foundRemote.length - shownLocal.length - shownRemote.length,
  };
}
