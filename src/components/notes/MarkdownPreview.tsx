import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Box } from '@/components/common';
import { api } from '@/lib/api';

/** Xem trước markdown. Không chạy HTML thô; liên kết mở bằng trình duyệt ngoài. */
export function MarkdownPreview({ content }: { content: string }) {
  return (
    <Box className="markdown selectable min-h-0 min-w-0 flex-1 overflow-auto px-2 wrap-anywhere">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <Box
              as="a"
              href={href}
              onClick={(event) => {
                event.preventDefault();
                if (href) api.open(href).catch(() => {});
              }}
            >
              {children}
            </Box>
          ),
        }}
      >
        {content}
      </Markdown>
    </Box>
  );
}
