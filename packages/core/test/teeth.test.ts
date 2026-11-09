import { describe, expect, it } from 'vitest';

import { TOOTH_CHART, TOOTH_NUMBERS, TOOTH_SHAPES, toothKind } from '../src';

describe('tooth chart geometry', () => {
  it('draws all 32 FDI teeth inside the canvas', () => {
    expect(TOOTH_SHAPES.map((s) => s.tooth).sort()).toEqual([...TOOTH_NUMBERS].sort());
    for (const s of TOOTH_SHAPES) {
      expect(s.x).toBeGreaterThan(0);
      expect(s.x).toBeLessThan(TOOTH_CHART.width);
      expect(s.y).toBeGreaterThan(0);
      expect(s.y).toBeLessThan(TOOTH_CHART.height);
    }
  });

  it('mirrors the patient: right side (quadrants 1 and 4) on the right of the screen', () => {
    const x = (n: number) => TOOTH_SHAPES.find((s) => s.tooth === n)!.x;
    expect(x(18)).toBeGreaterThan(x(28));
    expect(x(48)).toBeGreaterThan(x(38));
  });

  it('keeps neighbouring teeth from overlapping', () => {
    for (const arch of [true, false]) {
      const row = TOOTH_SHAPES.filter((s) => s.upper === arch);
      for (let i = 1; i < row.length; i++) {
        const a = row[i - 1]!;
        const b = row[i]!;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan((a.width + b.width) / 2 - 0.5);
      }
    }
  });

  it('classifies tooth types', () => {
    expect([11, 12, 13, 14, 16].map(toothKind)).toEqual([
      'central',
      'lateral',
      'canine',
      'premolar',
      'molar',
    ]);
  });
});
