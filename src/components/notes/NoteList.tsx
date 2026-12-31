import { cn } from 'cn';
import { FileText, FolderCog, Plus } from 'lucide-react';
import { Box, Button, Col, PlainButton, Row, Text } from '@/components/common';
import type { Notes } from '@/hooks/useNotes';
import { useI18n } from '@/i18n/useI18n';

export function NoteList({ notes }: { notes: Notes }) {
  const { t } = useI18n();
  const { files, doc, unsaved } = notes;
  return (
    <Col gap={1.5} panel className="min-h-0 p-2">
      <Row gap={1.5}>
        <Button id="new-note" size="xs" className="flex-1" onClick={notes.create}>
          <Plus />
          {t('newNote')}
        </Button>
        <Button
          id="note-folder"
          variant="outline"
          size="icon-xs"
          title={t('changeNoteFolder')}
          aria-label={t('changeNoteFolder')}
          onClick={notes.changeFolder}
        >
          <FolderCog />
        </Button>
      </Row>
      {files?.length === 0 && (
        <Text size="xs" tone="muted">
          {t('noNotes')}
        </Text>
      )}
      <Box as="ul" className="min-h-0 flex-1 overflow-y-auto">
        {files?.map((file) => (
          <Box as="li" key={file.name}>
            <PlainButton
              className={cn(
                'note flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-xs hover:bg-secondary',
                doc.name === file.name && 'bg-secondary font-semibold text-primary',
              )}
              title={file.name}
              onClick={() => notes.open(file.name)}
            >
              <FileText className="size-3.5 shrink-0" />
              <Text as="span" truncate className="min-w-0 flex-1">
                {file.name.slice(0, -3)}
              </Text>
              {unsaved.has(file.name) && (
                <Text as="span" title={t('unsavedNote')} className="size-2 rounded-full bg-amber-500" />
              )}
            </PlainButton>
          </Box>
        ))}
      </Box>
    </Col>
  );
}
