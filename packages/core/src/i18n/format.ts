import type { Locale } from '../constants/locales';
import { RTL_LOCALES } from '../constants/locales';
import { addDays, minutesToHHMM, parseDateKey, weekdayOf } from '../scheduling/time';
import type { DateKey, Localized, Minutes, Weekday } from '../types/common';

const WEEKDAYS: Record<Locale, readonly string[]> = {
  ar: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  he: ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};
const WEEKDAYS_SHORT: Record<Locale, readonly string[]> = {
  ar: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
  he: ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};
/** Levantine month names for Arabic; Hebrew uses the "ב" prefix form. */
const MONTHS: Record<Locale, readonly string[]> = {
  ar: [
    'كانون الثاني',
    'شباط',
    'آذار',
    'نيسان',
    'أيار',
    'حزيران',
    'تموز',
    'آب',
    'أيلول',
    'تشرين الأول',
    'تشرين الثاني',
    'كانون الأول',
  ],
  he: [
    'בינואר',
    'בפברואר',
    'במרץ',
    'באפריל',
    'במאי',
    'ביוני',
    'ביולי',
    'באוגוסט',
    'בספטמבר',
    'באוקטובר',
    'בנובמבר',
    'בדצמבר',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};

export const isRTL = (locale: Locale): boolean => RTL_LOCALES.includes(locale);

export const localize = (value: Localized, locale: Locale): string => value[locale];

export const weekdayName = (day: Weekday, locale: Locale): string => WEEKDAYS[locale][day] ?? '';
export const weekdayShort = (day: Weekday, locale: Locale): string =>
  WEEKDAYS_SHORT[locale][day] ?? '';

/** Arabic: "9:30 ص" · Hebrew: "09:30" · English: "9:30 AM". `compact` drops the suffix. */
export function formatTime(m: Minutes, locale: Locale, compact = false): string {
  if (locale === 'he') return minutesToHHMM(m);
  const h = Math.floor(m / 60);
  const base = `${h % 12 || 12}:${String(m % 60).padStart(2, '0')}`;
  if (compact) return base;
  if (locale === 'ar') return `${base} ${h < 12 ? 'ص' : 'م'}`;
  return `${base} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "الإثنين 9 تشرين الثاني" · "יום שני, 9 בנובמבר" · "Monday, 9 November" */
export function formatDate(key: DateKey, locale: Locale): string {
  const { month, day } = parseDateKey(key);
  const weekday = weekdayName(weekdayOf(key), locale);
  const monthName = MONTHS[locale][month - 1] ?? '';
  return locale === 'ar' ? `${weekday} ${day} ${monthName}` : `${weekday}, ${day} ${monthName}`;
}

/** "Today" / "Tomorrow" / full date. */
export function formatRelativeDay(
  key: DateKey,
  today: DateKey,
  locale: Locale,
  words: { today: string; tomorrow: string },
): string {
  if (key === today) return words.today;
  if (key === addDays(today, 1)) return words.tomorrow;
  return formatDate(key, locale);
}

export const listSeparator = (locale: Locale): string => (locale === 'ar' ? '، ' : ', ');
