import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';

export interface ConfirmSheetProps {
  readonly visible: boolean;
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly destructive?: boolean;
  readonly busy?: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

/** Bottom sheet for confirming irreversible actions. */
export function ConfirmSheet(p: ConfirmSheetProps) {
  return (
    <Modal
      visible={p.visible}
      transparent
      animationType="slide"
      onRequestClose={p.onClose}
      statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={p.onClose} accessibilityLabel={p.cancelLabel} />
      <SafeAreaView edges={['bottom']} style={styles.sheet} accessibilityViewIsModal>
        <View style={styles.grabber} />
        <AppText variant="title" accessibilityRole="header">
          {p.title}
        </AppText>
        <AppText variant="body" color={colors.muted}>
          {p.message}
        </AppText>
        <View style={styles.row}>
          <View style={styles.flex}>
            <Button variant="ghost" label={p.cancelLabel} onPress={p.onClose} />
          </View>
          <View style={styles.flex}>
            <Button
              variant={p.destructive ? 'danger' : 'primary'}
              label={p.confirmLabel}
              loading={p.busy}
              onPress={p.onConfirm}
            />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderColor: colors.goldLight,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.line,
    marginBottom: spacing.sm,
  },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  flex: { flex: 1 },
});
