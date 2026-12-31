import type { CommandGroup } from '@/data/catalog';
import { useI18n } from '@/i18n/useI18n';
import { fill } from '@/lib/template.js';

/** Các nhóm lệnh đã điền tên repo và lọc theo từ khoá; nhóm rỗng bị bỏ. */
export function useCommandRows(groups: CommandGroup[], repo: string, query: string) {
  const { lang } = useI18n();
  return groups
    .map((group) => ({
      key: group.title.en,
      title: group.title[lang],
      rows: group.items
        .map((c) => ({ cmd: fill(c.cmd, repo, lang), desc: fill(c[lang], repo), danger: Boolean(c.danger) }))
        .filter((c) => `${group.title[lang]} ${c.cmd} ${c.desc}`.toLowerCase().includes(query)),
    }))
    .filter((group) => group.rows.length > 0);
}
