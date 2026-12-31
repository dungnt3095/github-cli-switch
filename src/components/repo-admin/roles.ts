import type { Key } from '@/i18n/dictionaries';

/** Tên vai trò GitHub trả về → khoá dịch và giá trị gửi lại khi mời. */
export const roles: Record<string, [Key, string]> = {
  read: ['roleRead', 'pull'],
  triage: ['roleTriage', 'triage'],
  write: ['roleWrite', 'push'],
  maintain: ['roleMaintain', 'maintain'],
  admin: ['roleAdmin', 'admin'],
};
