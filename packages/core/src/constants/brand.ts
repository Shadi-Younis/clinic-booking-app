/** Brand mark geometry (100 × 100 viewBox) — drawn by each app with its own SVG renderer. */
export const BRAND_MARK = {
  viewBox: '0 0 100 100',
  /** The "M" monogram, drawn as a rounded stroke. */
  monogram: 'M27 72V31L50 59L73 31V72',
  monogramStroke: 7,
  /** Four-point sparkle, filled. */
  sparkle: 'M80 12l2.6 7.4 7.4 2.6-7.4 2.6L80 32l-2.6-7.4L70 22l7.4-2.6z',
  background: ['#17494F', '#0C2A2E'],
  gold: ['#E4C894', '#C19A5E', '#9A7440'],
} as const;
