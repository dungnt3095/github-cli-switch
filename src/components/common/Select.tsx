import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'select'>, 'children'> & {
  /** Từng cặp [giá trị, chữ hiển thị]. */
  options: [string, string][];
};

export function Select({ options, ...props }: Props) {
  return (
    <select {...props}>
      {options.map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
