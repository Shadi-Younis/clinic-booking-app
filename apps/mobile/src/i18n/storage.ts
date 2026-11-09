import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Locale } from '@clinic/core';
import { DEFAULT_LOCALE, isLocale, LOCALES } from '@clinic/core';
import { getLocales } from 'expo-localization';

const KEY = 'clinic.locale';

/** Saved choice → device language (if supported) → Arabic. */
export async function loadLocale(): Promise<Locale> {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (isLocale(saved)) return saved;
  } catch {
    // storage unavailable — fall through to device language
  }
  const device = getLocales()
    .map((l) => l.languageCode)
    .find((code): code is Locale => (LOCALES as readonly (string | null)[]).includes(code));
  return device ?? DEFAULT_LOCALE;
}

export async function saveLocale(locale: Locale): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, locale);
  } catch {
    // non-fatal: the choice just won't persist
  }
}
