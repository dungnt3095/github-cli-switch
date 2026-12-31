import type { ComponentProps } from 'react';

/**
 * Nút không có kiểu sẵn, cho dòng danh sách, tab, nút biểu tượng... (nút có kiểu thì dùng Button).
 * Mặc định type="button" để không vô tình gửi form.
 */
export function PlainButton(props: ComponentProps<'button'>) {
  return <button type="button" {...props} />;
}
