import { Col, SplitPane, Text } from '@/components/common';
import type { Ask } from '@/components/git/types';
import type { Fail } from '@/hooks/useNotify';
import { useNotes } from '@/hooks/useNotes';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import { NoteEditor } from './NoteEditor';
import { NoteList } from './NoteList';

type Props = {
  repo: string;
  /** Thư mục repo trên máy, để nhắc khi ghi chú nằm bên trong. */
  folder: string | null;
  ask: Ask;
  fail: Fail;
  /** Bản thu gọn cạnh ô commit: chỉ có trình soạn. */
  compact?: boolean;
};

export function NotesView({ repo, folder, ask, fail, compact }: Props) {
  const { t } = useI18n();
  const notes = useNotes(repo, fail, ask);
  const inside = folder && notes.dir && `${notes.dir}/`.startsWith(`${folder}/`);
  const hint = !notes.dir ? t('noNoteFolder') : notes.error ? errorText(t, notes.error) : notes.dir;

  return (
    <Col gap={1.5} className="min-h-0 flex-1">
      <Text
        size="xs"
        tone={notes.error ? 'danger' : 'muted'}
        truncate
        className="selectable shrink-0"
        title={hint}
      >
        {hint}
      </Text>
      {inside && !compact && (
        <Text size="xs" tone="warning" className="shrink-0">
          {t('noteInRepo')}
        </Text>
      )}
      {compact ? (
        <NoteEditor key={notes.doc.name ?? ''} notes={notes} compact />
      ) : (
        <SplitPane id="notes" initial={22}>
          <NoteList notes={notes} />
          <NoteEditor key={notes.doc.name ?? ''} notes={notes} />
        </SplitPane>
      )}
    </Col>
  );
}
