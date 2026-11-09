import type { Locale } from '../constants/locales';

/** A string translated into every supported locale. */
export type Localized = Readonly<Record<Locale, string>>;

/** Calendar date in the clinic time zone, formatted `YYYY-MM-DD`. */
export type DateKey = string;

/** Minutes since midnight in the clinic time zone (e.g. 9:30 → 570). */
export type Minutes = number;

/** Day of week, 0 = Sunday … 6 = Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
