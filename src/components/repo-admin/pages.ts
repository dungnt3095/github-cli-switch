import {
  Braces,
  Cloud,
  Info,
  Key,
  Link,
  Play,
  Shield,
  ShieldCheck,
  Globe,
  TriangleAlert,
  UserRound,
  Users,
  Webhook,
} from 'lucide-react';
import type { Role } from '@/lib/api/repoAdmin';

export type Access = 'local' | 'write' | 'admin';

/** Các mục cài đặt: biểu tượng, khoá dịch, quyền cần có. */
export const pages = {
  identity: [UserRound, 'pageIdentity', 'local'],
  remotes: [Link, 'pageRemotes', 'local'],
  general: [Info, 'pageGeneral', 'admin'],
  people: [Users, 'pagePeople', 'admin'],
  protection: [Shield, 'pageProtection', 'admin'],
  environments: [Cloud, 'pageEnvironments', 'admin'],
  secrets: [Braces, 'pageSecrets', 'write'],
  keys: [Key, 'pageKeys', 'admin'],
  hooks: [Webhook, 'pageHooks', 'admin'],
  actions: [Play, 'pageActions', 'admin'],
  pages: [Globe, 'pagePages', 'admin'],
  security: [ShieldCheck, 'pageSecurity', 'admin'],
  danger: [TriangleAlert, 'pageDanger', 'admin'],
} as const;

export type Page = keyof typeof pages;

export function allowed(access: Access, role: Role | undefined) {
  if (access === 'local') return true;
  if (access === 'write') return role === 'admin' || role === 'maintain' || role === 'write';
  return role === 'admin';
}
