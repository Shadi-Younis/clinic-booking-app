import { LOCALE_META, LOCALES } from '@clinic/core';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius } from '@/theme';

export function LanguageSwitch() {
  const { locale, setLocale, t } = useI18n();
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel={t('language')}>
      {LOCALES.map((l) => {
        const active = l === locale;
        return (
          <Pressable
            key={l}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={LOCALE_META[l].label}
            onPress={() => !active && setLocale(l)}
            style={[styles.item, active && styles.active]}>
            <AppText
              variant="micro"
              weight="semibold"
              color={active ? colors.onPrimary : colors.muted}>
              {LOCALE_META[l].short}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    padding: 2,
    backgroundColor: colors.surface,
  },
  item: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.pill },
  active: { backgroundColor: colors.primary },
});
