import type { useAppController } from '@/hooks/useAppController';

export type PersonalProps = {
  app: ReturnType<typeof useAppController>;
  login: string;
  /** Quyền token đang có; rỗng là không biết (vd token fine-grained). */
  scopes: string[];
  reload: () => void;
};

// GitHub chỉ trả quyền cao nhất nếu token bao gồm cả các quyền con.
const includes: Record<string, string[]> = {
  'user:email': ['user'],
  'read:org': ['write:org', 'admin:org'],
  'read:public_key': ['write:public_key', 'admin:public_key'],
  'write:public_key': ['admin:public_key'],
  'read:gpg_key': ['write:gpg_key', 'admin:gpg_key'],
  'write:gpg_key': ['admin:gpg_key'],
};

export const granted = (scopes: string[], scope: string) =>
  scopes.includes(scope) || !!includes[scope]?.some((parent) => scopes.includes(parent));

// Không có thông tin scope thì để GitHub quyết định khi gọi API.
export const hasScope = (scopes: string[], scope: string) => !scopes.length || granted(scopes, scope);
