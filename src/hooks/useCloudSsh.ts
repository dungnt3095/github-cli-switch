import type { Ask } from '@/components/git/types';
import { useI18n } from '@/i18n/useI18n';
import { api, type SshKey } from '@/lib/api';
import type { CloudSshKey } from '@/lib/api/user';
import type { Fail } from './useNotify';
import { useRemote } from './useRemote';
import { useUser } from './useUser';

/** So khoá theo loại và phần base64, bỏ qua ghi chú ở cuối. */
const body = (key: string) => key.split(/\s+/).slice(0, 2).join(' ');

export function useCloudSsh(login: string, ask: Ask, fail: Fail) {
  const { t } = useI18n();
  const cloud = useUser<CloudSshKey[]>(login, 'sshKeys', fail);
  const local = useRemote('ssh', () => api.sshList(), fail);
  const known = new Set(cloud.data?.map((key) => body(key.key)));
  const missing = cloud.data ? (local.data ?? []).filter((key) => !known.has(body(key.publicKey))) : [];
  const upload = (key: SshKey) =>
    cloud.run({ kind: 'addSshKey', title: key.name, key: key.publicKey }, t('keyUploaded', key.name));
  const remove = (key: CloudSshKey) =>
    ask({
      title: t('removeCloudKey', key.title),
      text: t('removeCloudKeyText'),
      confirm: t('drop'),
      action: () => cloud.run({ kind: 'deleteSshKey', id: key.id }),
    });
  return {
    keys: cloud.data,
    failed: cloud.failed,
    reload: cloud.reload,
    missing,
    busy: cloud.busy,
    upload,
    remove,
  };
}
