/**
 * Tooth chart geometry (FDI numbering), shared by every app that draws it.
 * Mirror view: the patient's right is on the right of the screen.
 * Coordinates are in a 300 × 290 viewBox.
 */
export const TOOTH_CHART = { width: 300, height: 290, centerX: 150 } as const;

const UPPER = [28, 27, 26, 25, 24, 23, 22, 21, 11, 12, 13, 14, 15, 16, 17, 18] as const;
const LOWER = [38, 37, 36, 35, 34, 33, 32, 31, 41, 42, 43, 44, 45, 46, 47, 48] as const;
const RX = 112;
const RY = 104;

export interface ToothShape {
  readonly tooth: number;
  readonly x: number;
  readonly y: number;
  /** Rotation in degrees so the tooth follows the arch. */
  readonly angle: number;
  readonly width: number;
  readonly height: number;
}

function shape(tooth: number, index: number, upper: boolean): ToothShape {
  const th = Math.PI * (1 - (index + 0.5) / 16);
  const cy = upper ? 138 : 152;
  const x = TOOTH_CHART.centerX + RX * Math.cos(th);
  const y = upper ? cy - RY * Math.sin(th) : cy + RY * Math.sin(th);
  const dx = -RX * Math.sin(th);
  const dy = (upper ? -1 : 1) * RY * Math.cos(th);
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (angle > 90) angle -= 180;
  if (angle < -90) angle += 180;
  const unit = tooth % 10;
  const width = unit <= 2 ? 13 : unit === 3 ? 14 : unit <= 5 ? 15.5 : 19;
  const height = unit <= 3 ? 22 : unit <= 5 ? 19 : 21;
  return {
    tooth,
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
    angle: Math.round(angle * 10) / 10,
    width,
    height,
  };
}

export const TOOTH_SHAPES: readonly ToothShape[] = [
  ...UPPER.map((t, i) => shape(t, i, true)),
  ...LOWER.map((t, i) => shape(t, i, false)),
];
