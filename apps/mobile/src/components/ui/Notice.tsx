import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { colors, radius, spacing, tint } from '@/theme';

import { AppText } from './AppText';

const TONES = {
  danger: { color: colors.danger, text: '#8E2C27', icon: 'alert' },
  warning: { color: colors.warning, text: '#7A520F', icon: 'alert' },
  info: { color: colors.info, text: '#1F4E80', icon: 'info' },
} as const;

/** Inline clinical/safety message. Uses role="alert" so screen readers announce it. */
export function Notice({ tone, message }: { tone: keyof typeof TONES; message: string }) {
  const t = TONES[tone];
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.box,
        { backgroundColor: tint(t.color, 0.07), borderColor: tint(t.color, 0.25) },
      ]}>
      <Icon name={t.icon} size={18} color={t.color} />
      <AppText variant="caption" color={t.text} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  text: { flex: 1, fontSize: 13.5, lineHeight: 20 },
});
