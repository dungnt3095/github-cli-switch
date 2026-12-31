import type { ComponentProps } from 'react';

/** `alt` bắt buộc; ảnh trang trí thì để chuỗi rỗng. */
export function Image(props: ComponentProps<'img'> & { alt: string }) {
  return <img {...props} />;
}
