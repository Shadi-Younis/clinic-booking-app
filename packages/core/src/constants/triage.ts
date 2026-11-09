/** Pain level (0–10) from which a dental visit is flagged as urgent. */
export const PAIN_URGENT_THRESHOLD = 7;

export const PAIN_SCALE = { MIN: 0, MAX: 10, DEFAULT: 5 } as const;

export const BODY_LIMITS = {
  WEIGHT_KG: { MIN: 30, MAX: 250, DEFAULT: 80 },
  HEIGHT_CM: { MIN: 120, MAX: 220, DEFAULT: 168 },
  GOAL_KG: { MIN: 30, MAX: 250, DEFAULT: 72 },
} as const;

/** WHO adult BMI cut-offs. */
export const BMI_CUTOFFS = { UNDER: 18.5, HEALTHY: 25, OVER: 30 } as const;
