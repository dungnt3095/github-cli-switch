const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
];

/** "3 giờ trước" / "3 hours ago" theo ngôn ngữ đang chọn. */
export function ago(seconds: number, lang: string) {
  const delta = seconds - Date.now() / 1000;
  const [unit, size] = units.find(([, size]) => Math.abs(delta) >= size) ?? ['second', 1];
  return new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(Math.round(delta / size), unit);
}
