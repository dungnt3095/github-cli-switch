/**
 * Xếp commit vào các cột để vẽ đồ thị. Commit phải theo thứ tự con trước cha.
 * Mỗi dòng: `col` là cột của chấm, `top` là các đường đi vào, `bottom` là các đường đi ra.
 * @param {{ hash: string, parents: string[] }[]} commits
 */
export function layoutGraph(commits) {
  /** @type {(string | null)[]} */
  const lanes = [];
  let width = 1;
  const free = () => {
    const empty = lanes.indexOf(null);
    return empty === -1 ? lanes.length : empty;
  };
  const rows = commits.map(({ hash, parents }) => {
    let col = lanes.indexOf(hash);
    const tip = col === -1;
    if (tip) {
      col = free();
      lanes[col] = null;
    }
    /** @type {[number, number][]} */
    const top = [];
    lanes.forEach((expected, i) => {
      if (expected === null) return;
      top.push([i, expected === hash ? col : i]);
      if (expected === hash) lanes[i] = null;
    });
    /** @type {[number, number][]} */
    const bottom = lanes.flatMap((expected, i) => (expected === null ? [] : [[i, i]]));
    parents.forEach((parent, n) => {
      let lane = lanes.indexOf(parent);
      if (lane === -1) {
        lane = n === 0 ? col : free();
        lanes[lane] = parent;
      } else if (n === 0 && lane > col) {
        // Nhánh chính giữ cột trái: kéo đường đang chờ cha này sang cột của commit.
        const passing = bottom.find(([from, to]) => from === lane && to === lane);
        if (passing) passing[1] = col;
        lanes[col] = parent;
        lanes[lane] = null;
        lane = col;
      }
      bottom.push([col, lane]);
    });
    width = Math.max(width, lanes.length);
    while (lanes.length && lanes[lanes.length - 1] === null) lanes.pop();
    return { col, top, bottom };
  });
  return { rows, width };
}
