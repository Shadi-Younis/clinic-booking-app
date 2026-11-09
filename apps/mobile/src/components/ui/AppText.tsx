import type { TextProps, TextStyle } from 'react-native';
import { StyleSheet, Text } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import type { TextFace, TextWeight } from '@/theme';
import { colors, fontFamily, fontSize } from '@/theme';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'label' | 'caption' | 'micro';

const VARIANTS: Record<
  Variant,
  { size: number; face: TextFace; weight: TextWeight; lineHeight: number }
> = {
  display: { size: fontSize.display, face: 'display', weight: 'semibold', lineHeight: 36 },
  title: { size: fontSize.xxl, face: 'display', weight: 'semibold', lineHeight: 30 },
  heading: { size: fontSize.lg, face: 'display', weight: 'semibold', lineHeight: 24 },
  body: { size: fontSize.base, face: 'body', weight: 'regular', lineHeight: 23 },
  label: { size: fontSize.md, face: 'body', weight: 'semibold', lineHeight: 20 },
  caption: { size: fontSize.sm, face: 'body', weight: 'regular', lineHeight: 18 },
  micro: { size: fontSize.xs, face: 'body', weight: 'medium', lineHeight: 16 },
};

export interface AppTextProps extends TextProps {
  readonly variant?: Variant;
  readonly weight?: TextWeight;
  readonly color?: string;
  readonly align?: TextStyle['textAlign'];
  /** Tabular digits for times, prices and counters. */
  readonly numeric?: boolean;
}

/** All text goes through here so fonts follow the active language. */
export function AppText({
  variant = 'body',
  weight,
  color = colors.ink,
  align,
  numeric,
  style,
  ...rest
}: AppTextProps) {
  const { locale } = useI18n();
  const v = VARIANTS[variant];
  return (
    <Text
      {...rest}
      style={[
        styles.base,
        {
          fontFamily: fontFamily(locale, v.face, weight ?? v.weight),
          fontSize: v.size,
          lineHeight: v.lineHeight,
          color,
          textAlign: align,
          fontVariant: numeric ? ['tabular-nums'] : undefined,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({ base: { writingDirection: 'auto' } });
