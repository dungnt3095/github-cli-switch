import type { ReactNode } from 'react';
import { useSplit } from '@/hooks/useSplit';
import { Col, Flex } from './Flex';
import { Splitter } from './Splitter';

type Props = {
  id: string;
  /** Phần trăm mặc định của ô đầu. */
  initial: number;
  /** Xếp trên / dưới thay vì trái / phải. */
  vertical?: boolean;
  children: [ReactNode, ReactNode];
};

/** Hai ô có thanh kéo ở giữa; kích thước được nhớ lại. */
export function SplitPane({ id, initial, vertical, children: [first, second] }: Props) {
  const { size, handle } = useSplit({ id, initial, vertical, min: 15, max: 85 });
  return (
    <Flex col={vertical} className="min-h-0 min-w-0 flex-1">
      <Col style={{ flexBasis: `${size}%` }} className="min-h-0 min-w-0 shrink-0 grow-0 [&>*]:flex-1">
        {first}
      </Col>
      <Splitter vertical={vertical} {...handle} />
      <Col className="min-h-0 min-w-0 flex-1 [&>*]:flex-1">{second}</Col>
    </Flex>
  );
}
