import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import {
  IBMPlexSansHebrew_400Regular,
  IBMPlexSansHebrew_500Medium,
  IBMPlexSansHebrew_600SemiBold,
} from '@expo-google-fonts/ibm-plex-sans-hebrew';
import { ReadexPro_500Medium, ReadexPro_600SemiBold } from '@expo-google-fonts/readex-pro';
import type { Locale } from '@clinic/core';

/** Fonts loaded once at startup (see app/_layout.tsx). */
export const FONT_ASSETS = {
  ReadexPro_500Medium,
  ReadexPro_600SemiBold,
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansHebrew_400Regular,
  IBMPlexSansHebrew_500Medium,
  IBMPlexSansHebrew_600SemiBold,
};

export type TextWeight = 'regular' | 'medium' | 'semibold';
export type TextFace = 'display' | 'body';

/**
 * Readex Pro (display) covers Arabic and Latin; Hebrew falls back to
 * IBM Plex Sans Hebrew for both faces, which pairs well with it.
 */
export function fontFamily(locale: Locale, face: TextFace, weight: TextWeight): string {
  if (locale === 'he') {
    return weight === 'semibold'
      ? 'IBMPlexSansHebrew_600SemiBold'
      : weight === 'medium'
        ? 'IBMPlexSansHebrew_500Medium'
        : 'IBMPlexSansHebrew_400Regular';
  }
  if (face === 'display')
    return weight === 'semibold' ? 'ReadexPro_600SemiBold' : 'ReadexPro_500Medium';
  return weight === 'semibold'
    ? 'IBMPlexSansArabic_600SemiBold'
    : weight === 'medium'
      ? 'IBMPlexSansArabic_500Medium'
      : 'IBMPlexSansArabic_400Regular';
}
