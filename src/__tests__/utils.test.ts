import { describe, expect, it } from '@jest/globals';
import { qrBlockCells, rotationToTilt, stackPosition } from '../utils';

describe('rotationToTilt', () => {
  it('maps a level phone held at a slight angle to zero', () => {
    const t = rotationToTilt(0, 0.6);
    expect(t.x).toBeCloseTo(0);
    expect(t.y).toBeCloseTo(0);
  });

  it('clamps to -1..1', () => {
    expect(rotationToTilt(5, 5)).toEqual({ x: 1, y: 1 });
    expect(rotationToTilt(-5, -5)).toEqual({ x: -1, y: -1 });
  });
});

describe('stackPosition', () => {
  const layout = { spacing: 64, peekOffset: 470, peekSpacing: 56 };

  it('stacks cards by index while none is selected', () => {
    expect(stackPosition(2, -1, layout)).toEqual({
      y: 128,
      scale: 1,
      opacity: 1,
      zIndex: 2,
    });
  });

  it('brings the selected card to the top and above the others', () => {
    const p = stackPosition(3, 3, layout);
    expect(p.y).toBe(0);
    expect(p.scale).toBe(1);
    expect(p.zIndex).toBeGreaterThan(stackPosition(2, 3, layout).zIndex);
  });

  it('moves the other cards down, smaller and dimmer', () => {
    expect(stackPosition(1, 0, layout)).toEqual({
      y: 526,
      scale: 0.94,
      opacity: 0.85,
      zIndex: 1,
    });
  });
});

describe('qrBlockCells', () => {
  it('is deterministic for a seed and differs between seeds', () => {
    const a = qrBlockCells('NN-2612-A14', 132);
    expect(qrBlockCells('NN-2612-A14', 132)).toEqual(a);
    expect(qrBlockCells('DS-2012-C07', 132).list).not.toEqual(a.list);
  });

  it('draws the three finder eyes', () => {
    const { list, cell } = qrBlockCells('seed', 210);
    expect(cell).toBe(10);
    const dark = new Set(list.map((c) => `${c.x / cell},${c.y / cell}`));
    // Outer ring corners and centre of each eye.
    for (const [c, r] of [
      [0, 0],
      [6, 6],
      [3, 3],
      [14, 0],
      [17, 3],
      [0, 14],
      [3, 17],
    ]) {
      expect(dark.has(`${c},${r}`)).toBe(true);
    }
    // The gap ring inside an eye is light.
    expect(dark.has('1,1')).toBe(false);
  });
});
