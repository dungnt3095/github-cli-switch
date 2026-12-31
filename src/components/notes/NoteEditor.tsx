import { Save, Trash2, Undo2 } from 'lucide-react';
import { Button, Col, Input, Row, TextArea } from '@/components/common';
import { useMarkdownEditor } from '@/hooks/useMarkdownEditor';
import type { Notes } from '@/hooks/useNotes';
import { useI18n } from '@/i18n/useI18n';
import { MarkdownPreview } from './MarkdownPreview';
import { NoteToolbar } from './NoteToolbar';

export function NoteEditor({ notes, compact }: { notes: Notes; compact?: boolean }) {
  const { t } = useI18n();
  const { doc, dirty } = notes;
  const { area, mode, setMode, mark, keys } = useMarkdownEditor(
    doc.content,
    (content) => notes.edit({ content }),
    notes.save,
    compact ? 'edit' : 'split',
  );

  return (
    <Col gap={1.5} className="min-h-0 min-w-0 flex-1" onKeyDown={keys}>
      <Row gap={1.5}>
        <Input
          id="note-title"
          autoComplete="off"
          aria-label={t('noteTitle')}
          placeholder={t('noteTitle')}
          className="h-8 min-w-0 bg-popover font-semibold"
          value={doc.title}
          readOnly={doc.name !== null}
          onChange={(e) => notes.edit({ title: e.target.value })}
        />
        {dirty && (
          <Button
            variant="ghost"
            size="icon-sm"
            title={t('discardNote')}
            aria-label={t('discardNote')}
            onClick={notes.discard}
          >
            <Undo2 />
          </Button>
        )}
        {doc.name && (
          <Button
            id="delete-note"
            variant="ghost"
            size="icon-sm"
            title={t('deleteNote')}
            aria-label={t('deleteNote')}
            onClick={() => notes.remove(doc.name!)}
          >
            <Trash2 />
          </Button>
        )}
        <Button id="save-note" size="sm" disabled={!dirty} onClick={notes.save}>
          <Save />
          {t('saveNote')}
        </Button>
      </Row>
      <NoteToolbar mode={mode} onMode={setMode} onMark={mark} />
      <Row className="min-h-0 flex-1 items-stretch gap-2">
        {mode !== 'preview' && (
          <TextArea
            id="note-content"
            ref={area}
            aria-label={t('noteContent')}
            placeholder={t('noteContent')}
            className="min-h-0 min-w-0 flex-1 resize-none rounded-md border bg-popover p-2 font-mono text-xs select-text"
            value={doc.content}
            onChange={(e) => notes.edit({ content: e.target.value })}
          />
        )}
        {mode !== 'edit' && <MarkdownPreview content={doc.content} />}
      </Row>
    </Col>
  );
}
