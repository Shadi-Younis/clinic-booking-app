import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadow, spacing } from '@/theme';

export interface CardProps extends PropsWithChildren {
  readonly onPress?: () => void;
  /** Coloured stripe on the leading edge (clinic accent). */
  readonly accent?: string;
  readonly elevated?: boolean;
  readonly style?: StyleProp<ViewStyle>;
  readonly accessibilityLabel?: string;
}

export function Card({
  children,
  onPress,
  accent,
  elevated,
  style,
  accessibilityLabel,
}: CardProps) {
  const body = (
    <>
      {accent ? <View style={[styles.stripe, { backgroundColor: accent }]} /> : null}
      {children}
    </>
  );
  const cardStyle = [styles.card, elevated && shadow.card, style];
  if (!onPress) return <View style={cardStyle}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  stripe: { position: 'absolute', top: 0, bottom: 0, start: 0, width: 4 },
  pressed: { borderColor: colors.goldLight, transform: [{ scale: 0.99 }] },
});
