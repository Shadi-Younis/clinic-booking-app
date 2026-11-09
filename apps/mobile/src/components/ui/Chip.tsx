import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

export interface ChipProps {
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
  /** Selected state in red — for answers that raise a clinical flag. */
  readonly tone?: 'default' | 'danger';
}

export function Chip({ label, selected, onPress, tone = 'default' }: ChipProps) {
  const activeColor = tone === 'danger' ? colors.danger : colors.primary;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={() => {
        Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
      style={[styles.chip, selected && { backgroundColor: activeColor, borderColor: activeColor }]}>
      <AppText variant="caption" weight="medium" color={selected ? colors.onPrimary : colors.ink}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Single- or multi-select group of chips bound to option keys. */
export function ChipGroup<K extends string>(props: {
  readonly options: readonly K[];
  readonly label: (key: K) => string;
  readonly value: K | null | readonly K[];
  readonly onChange: (next: K | null | K[]) => void;
  readonly dangerOption?: K;
}) {
  const multi = Array.isArray(props.value);
  const isSelected = (k: K) =>
    multi ? (props.value as readonly K[]).includes(k) : props.value === k;
  const toggle = (k: K) => {
    if (multi) {
      const arr = props.value as readonly K[];
      props.onChange(arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k]);
    } else {
      props.onChange(props.value === k ? null : k);
    }
  };
  return (
    <View style={styles.group}>
      {props.options.map((k) => (
        <Chip
          key={k}
          label={props.label(k)}
          selected={isSelected(k)}
          onPress={() => toggle(k)}
          tone={k === props.dangerOption ? 'danger' : 'default'}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md + 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm - 1 },
});
