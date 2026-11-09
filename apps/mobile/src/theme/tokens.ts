/**
 * Design tokens — the single source of every colour, size and radius in the
 * app. "White gallery with champagne-gold hairlines": white surfaces, deep
 * petrol for primary actions, gold reserved for premium accents.
 */
export const colors = {
  background: '#F5F6F5',
  surface: '#FFFFFF',
  surfaceAlt: '#F8F9F8',
  ink: '#13262A',
  muted: '#6C7B7D',
  line: '#E7EBEA',
  primary: '#123A3F',
  onPrimary: '#FFFFFF',
  gold: '#AE8850',
  goldLight: '#D3B27C',
  goldSoft: '#F6EFE3',
  goldDeep: '#94703C',
  success: '#2E8656',
  warning: '#B07418',
  danger: '#BF3F39',
  info: '#2F6FB0',
  overlay: 'rgba(19, 38, 42, 0.35)',
  clinic: {
    dental: '#2B7C93',
    slim: '#57875E',
    aesthetics: '#AD6378',
  },
} as const;

export type ClinicAccent = keyof typeof colors.clinic;

/** Gold gradient stops for premium buttons and highlights. */
export const goldGradient = [colors.goldLight, colors.gold, colors.goldDeep] as const;

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;

export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 } as const;

export const fontSize = {
  xs: 11.5,
  sm: 12.5,
  md: 14,
  base: 15,
  lg: 16,
  xl: 18,
  xxl: 22,
  display: 27,
} as const;

export const shadow = {
  card: {
    shadowColor: '#13262A',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  gold: {
    shadowColor: '#96703C',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
} as const;

/** Tinted background for a clinic accent (≈10% over white). */
export const tint = (hex: string, alpha = 0.1): string => {
  const a = Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
};

export const STATUS_COLOR = {
  pending: colors.warning,
  confirmed: colors.info,
  arrived: colors.primary,
  done: colors.success,
  cancelled: colors.muted,
  noshow: colors.danger,
} as const;
