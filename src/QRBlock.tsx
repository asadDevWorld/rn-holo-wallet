import { Canvas, Rect } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { qrBlockCells } from './utils';

export interface QRBlockProps {
  /** Any string; the same seed always draws the same block. */
  seed: string;
  size: number;
}

/** A deterministic pseudo QR block for the ticket back. Not a real code. */
export function QRBlock({ seed, size }: QRBlockProps) {
  const cells = useMemo(() => qrBlockCells(seed, size), [seed, size]);
  return (
    <Canvas style={{ width: size, height: size }}>
      <Rect x={0} y={0} width={size} height={size} color="#FFFFFF" />
      {cells.list.map((c, i) => (
        <Rect
          key={i}
          x={c.x}
          y={c.y}
          width={cells.cell}
          height={cells.cell}
          color="#111318"
        />
      ))}
    </Canvas>
  );
}
