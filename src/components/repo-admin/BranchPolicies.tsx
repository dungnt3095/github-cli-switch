import { X } from 'lucide-react';
import { Button, Input, Row, Text } from '@/components/common';
import { useAdminSection, type Target } from '@/hooks/useAdminSection';
import { useForm } from '@/hooks/useForm';
import type { Fail } from '@/hooks/useNotify';
import { useI18n } from '@/i18n/useI18n';
import type { BranchPolicy } from '@/lib/api';

export function BranchPolicies({ to, env, fail }: { to: Target; env: string; fail: Fail }) {
  const { t } = useI18n();
  const policies = useAdminSection<BranchPolicy[]>(to, { kind: 'branchPolicies', env }, fail);
  const form = useForm({ name: '' });
  const add = async () => {
    const name = form.values.name.trim();
    if (name && (await policies.run({ kind: 'addBranchPolicy', env, name }))) form.reset();
  };
  return (
    <Row wrap gap={1}>
      {policies.data?.map((policy) => (
        <Button
          key={policy.id}
          variant="outline"
          size="xs"
          onClick={() => policies.run({ kind: 'deleteBranchPolicy', env, id: policy.id })}
        >
          <Text as="span" className="font-mono">
            {policy.name}
          </Text>
          <X />
        </Button>
      ))}
      <Input
        id="pattern"
        aria-label={t('patternLabel')}
        placeholder={t('patternLabel')}
        className="h-7 w-60 text-xs"
        value={form.values.name}
        onChange={(e) => form.change({ name: e.target.value })}
      />
      <Button variant="outline" size="xs" disabled={policies.busy || !form.values.name.trim()} onClick={add}>
        {t('addIt')}
      </Button>
    </Row>
  );
}
