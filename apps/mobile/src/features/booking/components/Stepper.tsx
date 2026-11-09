import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

export interface StepperProps {
  readonly label: string;
  readonly value: number;
  readonly unit: string;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly onChange: (v: number) => void;
}

/** Numeric input with − / + buttons; long-press jumps by 5 steps. */
export function Stepper({ label, value, unit, min, max, step = 1, onChange }: StepperProps) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  const Btn = ({ delta, icon }: { delta: number; icon: 'plus' | 'close' }) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${delta > 0 ? '+' : '−'}${step}`}
      onPress={() => set(value + delta)}
      onLongPress={() => set(value + delta * 5)}
      style={({ pressed }) => [styles.btn, pressed && { borderColor: colors.goldLight }]}>
      {icon === 'plus' ? <Icon name="plus" size={18} /> : <AppText variant="heading">−</AppText>}
    </Pressable>
  );
  return (
    <View
      style={styles.row}
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value }}>
      <AppText variant="body" style={styles.label}>
        {label}
      </AppText>
      <Btn delta={-step} icon="close" />
      <AppText variant="heading" numeric style={styles.value}>
        {value}{' '}
        <AppText variant="caption" color={colors.muted}>
          {unit}
        </AppText>
      </AppText>
      <Btn delta={step} icon="plus" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: spacing.sm,
    paddingStart: spacing.md,
    marginBottom: spacing.sm,
  },
  label: { flex: 1 },
  value: { minWidth: 76, textAlign: 'center' },
  btn: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
});
