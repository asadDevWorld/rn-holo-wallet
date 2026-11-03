import { Canvas, Rect } from '@shopify/react-native-skia';
import { useMemo } from 'react';

/** A deterministic pseudo QR block for the ticket back. Not a real code. */
export function QRBlock({ seed, size }: { seed: string; size: number }) {
  const cells = useMemo(() => {
    const n = 21;
    let h = 2166136261;
    for (const ch of seed) {
      h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    }
    const list: { x: number; y: number }[] = [];
    const cell = size / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const eye = (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
        let dark: boolean;
        if (eye) {
          const rr = r % (n - 7) < 7 ? r % (n - 7) : r;
          const cc = c % (n - 7) < 7 ? c % (n - 7) : c;
          const er = rr >= 7 ? rr - (n - 7) : rr;
          const ec = cc >= 7 ? cc - (n - 7) : cc;
          dark = er === 0 || er === 6 || ec === 0 || ec === 6 || (er >= 2 && er <= 4 && ec >= 2 && ec <= 4);
        } else {
          h = Math.imul(h ^ (r * 31 + c), 16777619) >>> 0;
          dark = (h & 0x80000) !== 0;
        }
        if (dark) {
          list.push({ x: c * cell, y: r * cell });
        }
      }
    }
    return { list, cell };
  }, [seed, size]);
  return (
    <Canvas style={{ width: size, height: size }}>
      <Rect x={0} y={0} width={size} height={size} color="#FFFFFF" />
      {cells.list.map((c, i) => (
        <Rect key={i} x={c.x} y={c.y} width={cells.cell} height={cells.cell} color="#111318" />
      ))}
    </Canvas>
  );
}
