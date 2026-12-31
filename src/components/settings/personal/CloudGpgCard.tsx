import { ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button, Text, TextArea } from '@/components/common';
import { SettingsCard, SettingsRow } from '@/components/settings/SettingsCard';
import { useUser } from '@/hooks/useUser';
import { useI18n } from '@/i18n/useI18n';
import type { CloudGpgKey } from '@/lib/api/user';
import { Loading } from '@/components/repo-admin/Loading';
import { GrantScope } from './GrantScope';
import { hasScope, type PersonalProps } from './types';

export function CloudGpgCard(props: PersonalProps) {
  const { app, login, scopes } = props;
  const canAdd = hasScope(scopes, 'write:gpg_key');
  const [showDeleteScope, setShowDeleteScope] = useState(false);
  const canDelete = hasScope(scopes, 'admin:gpg_key');
  const { t } = useI18n();
  const gpg = useUser<CloudGpgKey[]>(login, 'gpgKeys', app.fail);
  const [key, setKey] = useState('');
  const trimmed = key.trim();
  const block =
    /^-----BEGIN PGP PUBLIC KEY BLOCK-----\r?\n([\s\S]+)\r?\n-----END PGP PUBLIC KEY BLOCK-----$/.exec(
      trimmed,
    );
  const valid = !!block && !/-----BEGIN |-----END |PRIVATE KEY/i.test(block[1]);
  const add = async () => {
    if (!valid || !canAdd || gpg.busy) return;
    if (await gpg.run({ kind: 'addGpgKey', key: trimmed })) setKey('');
  };
  const remove = (item: CloudGpgKey) =>
    app.remove.ask({
      title: t('removeCloudKey', item.name || item.key_id),
      text: t('removeGpgText'),
      confirm: t('drop'),
      action: () => gpg.run({ kind: 'deleteGpgKey', id: item.id }),
    });
  return (
    <SettingsCard icon={ShieldCheck} title={t('cloudGpgTitle')}>
      {!gpg.data && <Loading failed={gpg.failed} onRetry={gpg.reload} />}
      {gpg.data?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noKeys')}
        </Text>
      )}
      {gpg.data?.map((item) => (
        <SettingsRow key={item.id} title={item.name || item.key_id} note={item.key_id}>
          <Button
            disabled={gpg.busy}
            variant="outline"
            size="icon-sm"
            title={t('drop')}
            aria-label={t('drop')}
            onClick={() => (canDelete ? remove(item) : setShowDeleteScope(true))}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </SettingsRow>
      ))}
      {showDeleteScope && !canDelete && !!gpg.data?.length && (
        <GrantScope {...props} scope="admin:gpg_key" reason="grantKeyDelete" />
      )}
      {!canAdd ? (
        <GrantScope {...props} scope="write:gpg_key" reason="grantKeyAdd" />
      ) : (
        <>
          <TextArea
            disabled={gpg.busy}
            aria-invalid={!!trimmed && !valid}
            id="gpg-key"
            aria-label={t('gpgLabel')}
            placeholder={t('gpgLabel')}
            rows={3}
            spellCheck={false}
            className="selectable w-full rounded-md border bg-popover p-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            value={key}
            onChange={(e) => {
              const value = e.target.value;
              if (/PRIVATE KEY/i.test(value)) {
                setKey('');
                app.fail('E:errPublicGpg');
              } else setKey(value);
            }}
          />
          {trimmed && !valid && (
            <Text size="xs" tone="danger">
              {t('errPublicGpg')}
            </Text>
          )}
          <Button id="gpg-add" size="sm" className="self-start" disabled={gpg.busy || !valid} onClick={add}>
            {t('addIt')}
          </Button>
        </>
      )}
    </SettingsCard>
  );
}
