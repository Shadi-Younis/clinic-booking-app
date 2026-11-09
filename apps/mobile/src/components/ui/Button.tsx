import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { colors, goldGradient, radius, shadow, spacing } from '@/theme';

import { AppText } from './AppText';

type Variant = 'primary' | 'gold' | 'ghost' | 'danger';

export interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: Variant;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly icon?: ReactNode;
  readonly size?: 'md' | 'sm';
  readonly accessibilityHint?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
  size = 'md',
  accessibilityHint,
}: ButtonProps) {
  const inactive = disabled || loading;
  const fg = variant === 'ghost' ? colors.ink : colors.onPrimary;
  const content = (
    <View style={[styles.inner, size === 'sm' && styles.innerSm]}>
      {loading ? <ActivityIndicator color={fg} /> : icon}
      <AppText variant={size === 'sm' ? 'label' : 'heading'} color={fg}>
        {label}
      </AppText>
    </View>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      accessibilityHint={accessibilityHint}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' && styles.sm,
        variant === 'primary' && styles.primary,
        variant === 'ghost' && styles.ghost,
        variant === 'danger' && styles.danger,
        variant === 'gold' && shadow.gold,
        inactive && styles.disabled,
        pressed && styles.pressed,
      ]}>
      {variant === 'gold' ? (
        <LinearGradient
          colors={goldGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.md, overflow: 'hidden', minHeight: 50, justifyContent: 'center' },
  sm: { minHeight: 38, borderRadius: radius.sm },
  gradient: { flex: 1, justifyContent: 'center' },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  innerSm: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  primary: { backgroundColor: colors.primary },
  ghost: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  danger: { backgroundColor: colors.danger },
  disabled: { opacity: 0.4 },
  pressed: { transform: [{ scale: 0.985 }] },
});
