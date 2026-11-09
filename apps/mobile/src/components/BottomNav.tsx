import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { AppText } from '@/components/ui';
import { useBooking } from '@/features/booking/store';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme';

export function BottomNav() {
  const { t } = useI18n();
  const path = usePathname();
  const start = useBooking((s) => s.start);

  const Tab = ({
    href,
    icon,
    label,
  }: {
    href: '/' | '/visits';
    icon: 'home' | 'calendar';
    label: string;
  }) => {
    const active = path === href;
    return (
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        onPress={() => router.replace(href)}
        style={styles.tab}>
        <Icon name={icon} color={active ? colors.gold : colors.muted} />
        <AppText
          variant="micro"
          color={active ? colors.ink : colors.muted}
          weight={active ? 'semibold' : 'medium'}>
          {label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <View style={styles.bar} accessibilityRole="tablist">
      <Tab href="/" icon="home" label={t('navHome')} />
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          start();
          router.push('/book');
        }}
        style={styles.tab}>
        <View style={styles.fab}>
          <Icon name="plus" color={colors.onPrimary} size={22} />
        </View>
        <AppText variant="micro" color={colors.muted}>
          {t('navBook')}
        </AppText>
      </Pressable>
      <Tab href="/visits" icon="calendar" label={t('navVisits')} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: spacing.xs },
  fab: {
    width: 48,
    height: 48,
    borderRadius: radius.md + 2,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
    borderWidth: 3,
    borderColor: colors.surface,
    outlineColor: colors.goldLight,
    outlineWidth: 1,
    outlineStyle: 'solid',
  },
});
