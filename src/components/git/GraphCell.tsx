import type { layoutGraph } from '@/lib/graph';

type GraphRow = ReturnType<typeof layoutGraph>['rows'][number];

const colors = ['#6d3fd6', '#2f7de1', '#e07b24', '#1f9d55', '#d0366f', '#0f9fb0'];
const step = 12;
const x = (lane: number) => 8 + lane * step;
export const ROW = 44;

export function GraphCell({ row, width }: { row: GraphRow; width: number }) {
  const lanes = Math.min(width, 8);
  const line = (from: number, to: number, y1: number, y2: number, lane: number, key: string) => (
    <path
      key={key}
      d={`M${x(from)} ${y1} C${x(from)} ${(y1 + y2) / 2} ${x(to)} ${(y1 + y2) / 2} ${x(to)} ${y2}`}
      stroke={colors[lane % colors.length]}
      strokeWidth="1.5"
      fill="none"
    />
  );
  return (
    <svg width={x(lanes - 1) + 8} height={ROW} className="shrink-0 overflow-hidden" aria-hidden>
      {row.top.map(([from, to], i) => line(from, to, 0, ROW / 2, from, `t${i}`))}
      {row.bottom.map(([from, to], i) => line(from, to, ROW / 2, ROW, to, `b${i}`))}
      <circle cx={x(row.col)} cy={ROW / 2} r="4" fill={colors[row.col % colors.length]} />
    </svg>
  );
}
