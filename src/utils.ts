/** Maps device rotation (radians) to a tilt vector clamped to -1..1. */
export function rotationToTilt(gamma: number, beta: number) {
  return {
    // gamma: left/right tilt, beta: front/back tilt.
    x: Math.max(-1, Math.min(1, gamma / 0.8)),
    y: Math.max(-1, Math.min(1, (beta - 0.6) / 0.8)),
  };
}

export interface StackLayout {
  /** Vertical step between cards while none is selected. */
  spacing: number;
  /** Where the unselected cards start while one is selected. */
  peekOffset: number;
  /** Vertical step between the unselected cards while one is selected. */
  peekSpacing: number;
}

/** Position of a wallet card for the given selection (-1 for none). */
export function stackPosition(
  index: number,
  selected: number,
  layout: StackLayout
) {
  'worklet';
  const chosen = selected === index;
  const anySelected = selected >= 0;
  // Unselected cards peek from the bottom, one title each, while one is open.
  const y = anySelected
    ? chosen
      ? 0
      : layout.peekOffset + index * layout.peekSpacing
    : index * layout.spacing;
  return {
    y,
    scale: anySelected && !chosen ? 0.94 : 1,
    opacity: anySelected && !chosen ? 0.85 : 1,
    zIndex: chosen ? 10000 : index,
  };
}

/* eslint-disable no-bitwise -- FNV-style hash for the pseudo code */
/** Cells of a deterministic pseudo QR block (21 x 21). Not a real code. */
export function qrBlockCells(seed: string, size: number) {
  const n = 21;
  let h = 2166136261;
  for (const ch of seed) {
    h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  }
  const list: { x: number; y: number }[] = [];
  const cell = size / n;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const eye =
        (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
      let dark: boolean;
      if (eye) {
        const rr = r % (n - 7) < 7 ? r % (n - 7) : r;
        const cc = c % (n - 7) < 7 ? c % (n - 7) : c;
        const er = rr >= 7 ? rr - (n - 7) : rr;
        const ec = cc >= 7 ? cc - (n - 7) : cc;
        dark =
          er === 0 ||
          er === 6 ||
          ec === 0 ||
          ec === 6 ||
          (er >= 2 && er <= 4 && ec >= 2 && ec <= 4);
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
}
