import {
  Bold,
  Code,
  Heading,
  Italic,
  Link,
  List,
  ListChecks,
  ListOrdered,
  Quote,
  Strikethrough,
  Table,
} from 'lucide-react';
import { Button, Row, Select } from '@/components/common';
import type { Mode } from '@/hooks/useMarkdownEditor';
import { useI18n } from '@/i18n/useI18n';
import type { MarkAction } from '@/lib/markdown.js';

const tools = [
  ['heading', Heading, 'mdHeading'],
  ['bold', Bold, 'mdBold'],
  ['italic', Italic, 'mdItalic'],
  ['strike', Strikethrough, 'mdStrike'],
  ['code', Code, 'mdCode'],
  ['link', Link, 'mdLink'],
  ['bullet', List, 'mdBullet'],
  ['number', ListOrdered, 'mdNumber'],
  ['task', ListChecks, 'mdTask'],
  ['quote', Quote, 'mdQuote'],
  ['table', Table, 'mdTable'],
] as const;

type Props = { mode: Mode; onMode: (mode: Mode) => void; onMark: (action: MarkAction) => void };

export function NoteToolbar({ mode, onMode, onMark }: Props) {
  const { t } = useI18n();
  return (
    <Row wrap gap={0.5} className="shrink-0">
      {tools.map(([action, Icon, label]) => (
        <Button
          key={action}
          id={`md-${action}`}
          variant="ghost"
          size="icon-xs"
          title={t(label)}
          aria-label={t(label)}
          disabled={mode === 'preview'}
          onClick={() => onMark(action)}
        >
          <Icon />
        </Button>
      ))}
      <Select
        id="note-mode"
        aria-label={t('modePreview')}
        className="ml-auto h-6 rounded-md border bg-popover px-1 text-xs"
        value={mode}
        options={[
          ['edit', t('modeEdit')],
          ['split', t('modeSplit')],
          ['preview', t('modePreview')],
        ]}
        onChange={(e) => onMode(e.target.value as Mode)}
      />
    </Row>
  );
}
