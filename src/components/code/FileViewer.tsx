import { BookOpen, Copy, FileCode, WrapText } from 'lucide-react';
import { Button, Col, Row, Text } from '@/components/common';
import { MarkdownPreview } from '@/components/notes/MarkdownPreview';
import { useCodeFile } from '@/hooks/useCodeFiles';
import { useStored } from '@/hooks/useStored';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import { CodeLines } from './CodeLines';

type Props = { dir: string; path: string | null; onCopy: (text: string) => void };

export function FileViewer({ dir, path, onCopy }: Props) {
  const { t } = useI18n();
  const file = useCodeFile(dir, path);
  const [wrap, setWrap] = useStored('wrapCode', false);
  const [preview, setPreview] = useStored('codePreview', true);
  const content = file?.value;
  const text = content?.kind === 'text' ? content.text : null;
  const markdown = text !== null && /\.(md|markdown)$/i.test(path ?? '');

  if (!path)
    return (
      <Col panel className="min-h-0 min-w-0">
        <Text tone="muted" className="m-auto p-4 text-center">
          {t('pickFile')}
        </Text>
      </Col>
    );

  const body = () => {
    if (text !== null) {
      if (markdown && preview) return <MarkdownPreview content={text} />;
      return <CodeLines path={path} text={text} wrap={wrap} />;
    }
    const message = file?.error
      ? errorText(t, file.error)
      : t(!content ? 'loading' : content.kind === 'binary' ? 'binaryFile' : 'fileTooBig');
    return (
      <Text size="xs" tone={file?.error ? 'danger' : 'muted'} className="selectable p-3">
        {message}
      </Text>
    );
  };

  return (
    <Col panel className="min-h-0 min-w-0">
      <Row gap={2} className="shrink-0 border-b px-2 py-1.5">
        <FileCode className="size-4 shrink-0 text-primary" />
        <Text
          as="span"
          truncate
          size="xs"
          weight="semibold"
          className="selectable min-w-0 flex-1"
          title={path}
        >
          {path}
        </Text>
        {text !== null && (
          <>
            <Text as="span" size="xs" tone="muted" className="shrink-0">
              {t('lineCount', text ? text.replace(/\n$/, '').split('\n').length : 0)}
            </Text>
            {markdown && (
              <Button
                id="code-preview"
                variant={preview ? 'default' : 'outline'}
                size="icon-xs"
                aria-pressed={preview}
                title={t(preview ? 'markdownSource' : 'markdownPreview')}
                aria-label={t(preview ? 'markdownSource' : 'markdownPreview')}
                onClick={() => setPreview(!preview)}
              >
                <BookOpen />
              </Button>
            )}
            <Button
              id="code-wrap"
              variant={wrap ? 'default' : 'outline'}
              size="icon-xs"
              aria-pressed={wrap}
              title={t('wrapLines')}
              aria-label={t('wrapLines')}
              onClick={() => setWrap(!wrap)}
            >
              <WrapText />
            </Button>
            <Button
              id="code-copy"
              variant="outline"
              size="icon-xs"
              title={t('copyContent')}
              aria-label={t('copyContent')}
              onClick={() => onCopy(text)}
            >
              <Copy />
            </Button>
          </>
        )}
      </Row>
      {body()}
    </Col>
  );
}
