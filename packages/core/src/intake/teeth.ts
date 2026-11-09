/**
 * Illustrated jaw geometry (FDI numbering), shared by every app that draws it.
 * Occlusal view (looking at the biting surfaces), mirror orientation: the
 * patient's right is on the right of the screen. All values are in a
 * 320 × 330 viewBox and are pure data/SVG path strings — no rendering here.
 */
export const TOOTH_CHART = { width: 320, height: 330, centerX: 160 } as const;

export type ToothKind = 'central' | 'lateral' | 'canine' | 'premolar' | 'molar';

const UPPER = [28, 27, 26, 25, 24, 23, 22, 21, 11, 12, 13, 14, 15, 16, 17, 18] as const;
const LOWER = [38, 37, 36, 35, 34, 33, 32, 31, 41, 42, 43, 44, 45, 46, 47, 48] as const;

/**
 * Each arch is a parabola (narrow and rounded at the front, opening towards
 * the molars), which reads as a real dental arch rather than a circle.
 * `front` is the y of the incisors, `depth` how far back the molars reach.
 */
const ARCH = {
  upper: { front: 24, halfWidth: 122, depth: 124 },
  lower: { front: 306, halfWidth: 116, depth: 120 },
} as const;

/** Relative size per tooth type: width along the arch, depth across it. */
const BASE: Record<ToothKind, { w: number; d: number }> = {
  central: { w: 13, d: 10 },
  lateral: { w: 10.5, d: 9.5 },
  canine: { w: 11.5, d: 12.5 },
  premolar: { w: 12.5, d: 14 },
  molar: { w: 17, d: 17 },
};
const GAP = 1.6;

export const toothKind = (tooth: number): ToothKind => {
  const unit = tooth % 10;
  if (unit === 1) return 'central';
  if (unit === 2) return 'lateral';
  if (unit === 3) return 'canine';
  return unit <= 5 ? 'premolar' : 'molar';
};

export interface ToothShape {
  readonly tooth: number;
  readonly kind: ToothKind;
  readonly upper: boolean;
  readonly x: number;
  readonly y: number;
  /** Rotation in degrees so the tooth follows the arch. */
  readonly angle: number;
  readonly width: number;
  readonly depth: number;
  /** Outline centred on (0,0), before rotation. */
  readonly outline: string;
  /** Fissure / ridge lines on the biting surface. */
  readonly detail: string;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function roundedRect(w: number, h: number, r: number): string {
  const x = w / 2;
  const y = h / 2;
  return `M${r1(-x + r)},${r1(-y)}H${r1(x - r)}Q${r1(x)},${r1(-y)} ${r1(x)},${r1(-y + r)}V${r1(y - r)}Q${r1(x)},${r1(y)} ${r1(x - r)},${r1(y)}H${r1(-x + r)}Q${r1(-x)},${r1(y)} ${r1(-x)},${r1(y - r)}V${r1(-y + r)}Q${r1(-x)},${r1(-y)} ${r1(-x + r)},${r1(-y)}Z`;
}

function outlineFor(kind: ToothKind, w: number, d: number): { outline: string; detail: string } {
  const m = Math.min(w, d);
  switch (kind) {
    case 'molar':
      return {
        outline: roundedRect(w, d, m * 0.36),
        detail: `M${r1(-w * 0.24)},${r1(-d * 0.04)}Q0,${r1(d * 0.1)} ${r1(w * 0.24)},${r1(-d * 0.04)}M${r1(-w * 0.03)},${r1(-d * 0.27)}Q${r1(w * 0.07)},0 ${r1(-w * 0.03)},${r1(d * 0.27)}`,
      };
    case 'premolar':
      return {
        outline: roundedRect(w, d, m * 0.46),
        detail: `M${r1(-w * 0.2)},0Q0,${r1(d * 0.1)} ${r1(w * 0.2)},0`,
      };
    case 'canine':
      return {
        outline: `M0,${r1(-d / 2)}C${r1(w * 0.64)},${r1(-d * 0.32)} ${r1(w * 0.64)},${r1(d * 0.32)} 0,${r1(d / 2)}C${r1(-w * 0.64)},${r1(d * 0.32)} ${r1(-w * 0.64)},${r1(-d * 0.32)} 0,${r1(-d / 2)}Z`,
        detail: `M0,${r1(-d * 0.26)}L0,${r1(d * 0.26)}`,
      };
    default:
      return {
        outline: roundedRect(w, d, m * 0.48),
        detail: `M${r1(-w * 0.26)},${r1(-d * 0.08)}L${r1(w * 0.26)},${r1(-d * 0.08)}`,
      };
  }
}

/** Points along the arch from the patient's left molars to the right molars. */
function sampleArch(upper: boolean, inset = 0, steps = 480) {
  const a = upper ? ARCH.upper : ARCH.lower;
  const w = a.halfWidth - inset;
  const d = a.depth - inset * 0.6;
  const front = upper ? a.front + inset : a.front - inset;
  const pts: { x: number; y: number; u: number; s: number }[] = [];
  let s = 0;
  for (let i = 0; i <= steps; i++) {
    const u = -1 + (2 * i) / steps;
    const x = TOOTH_CHART.centerX + w * u;
    const y = upper ? front + d * u * u : front - d * u * u;
    const prev = pts[pts.length - 1];
    if (prev) s += Math.hypot(x - prev.x, y - prev.y);
    pts.push({ x, y, u, s });
  }
  return pts;
}

function layoutArch(order: readonly number[], upper: boolean): ToothShape[] {
  const pts = sampleArch(upper);
  const length = pts[pts.length - 1]!.s;
  const raw = order.map((t) => BASE[toothKind(t)]);
  const total = raw.reduce((sum, b) => sum + b.w, 0);
  // Scale teeth so the arch is filled edge to edge with a small natural gap.
  const scale = (length * 0.97 - GAP * order.length) / total;
  const a = upper ? ARCH.upper : ARCH.lower;
  let cursor = length * 0.015;
  return order.map((tooth, i) => {
    const w = raw[i]!.w * scale;
    const d = raw[i]!.d * scale;
    const target = cursor + GAP / 2 + w / 2;
    cursor += w + GAP;
    const p = pts.find((q) => q.s >= target) ?? pts[pts.length - 1]!;
    const dx = a.halfWidth;
    const dy = (upper ? 2 : -2) * a.depth * p.u;
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angle > 90) angle -= 180;
    if (angle < -90) angle += 180;
    const kind = toothKind(tooth);
    return {
      tooth,
      kind,
      upper,
      x: r1(p.x),
      y: r1(p.y),
      angle: r1(angle),
      width: r1(w),
      depth: r1(d),
      ...outlineFor(kind, w, d),
    };
  });
}

export const TOOTH_SHAPES: readonly ToothShape[] = [
  ...layoutArch(UPPER, true),
  ...layoutArch(LOWER, false),
];

const pathThrough = (pts: readonly { x: number; y: number }[]) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${r1(p.x)},${r1(p.y)}`).join('');

/** Gum ridge under each arch (stroke it thickly with round caps). */
export const GUM_PATHS = {
  upper: pathThrough(sampleArch(true, 0, 96)),
  lower: pathThrough(sampleArch(false, 0, 96)),
} as const;

/** Soft palate (inside the upper arch) and tongue (inside the lower arch), as closed shapes. */
export const MOUTH_PATHS = {
  palate: `${pathThrough(sampleArch(true, 24, 64))}Z`,
  tongue: `${pathThrough(sampleArch(false, 26, 64))}Z`,
} as const;

/** Where to place the jaw/side labels (rendered as native text by each app). */
export const TOOTH_CHART_LABELS = {
  upperJaw: { x: TOOTH_CHART.centerX, y: 96 },
  lowerJaw: { x: TOOTH_CHART.centerX, y: 234 },
  right: { x: TOOTH_CHART.width - 4, y: 165 },
  left: { x: 4, y: 165 },
} as const;
