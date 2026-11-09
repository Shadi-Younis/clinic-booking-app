import type { DateKey, Localized, Minutes } from '@clinic/core';
import { formatDate, formatRelativeDay, formatTime } from '@clinic/core';
import { useMemo } from 'react';

import { useI18n } from '@/i18n/I18nProvider';

import { useClinicNow } from './useClinicNow';

/** Locale-bound formatters for screens. */
export function useFormat() {
  const { locale, t } = useI18n();
  const { date: today } = useClinicNow();
  return useMemo(
    () => ({
      l: (v: Localized) => v[locale],
      time: (m: Minutes, compact = false) => formatTime(m, locale, compact),
      date: (d: DateKey) => formatDate(d, locale),
      day: (d: DateKey) =>
        formatRelativeDay(d, today, locale, { today: t('today'), tomorrow: t('tomorrow') }),
    }),
    [locale, t, today],
  );
}
