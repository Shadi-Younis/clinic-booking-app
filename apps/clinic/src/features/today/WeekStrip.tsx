import type { Appointment, ClinicSettings, DateKey } from '@clinic/core';
import { addDays, isClosedDay, parseDateKey, weekdayOf, weekdayShort } from '@clinic/core';

import { useI18n } from '@/i18n/I18nProvider';

import styles from './Today.module.css';

export function WeekStrip({
  date,
  today,
  appointments,
  settings,
  onSelect,
}: {
  date: DateKey;
  today: DateKey;
  appointments: readonly Appointment[];
  settings: ClinicSettings;
  onSelect: (d: DateKey) => void;
}) {
  const { t, locale } = useI18n();
  const start = addDays(date, -weekdayOf(date));
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return (
    <div className={styles.week}>
      {days.map((d) => {
        const n = appointments.filter((a) => a.date === d && a.status !== 'cancelled').length;
        return (
          <button
            key={d}
            className={`${styles.day} ${d === today ? styles.today : ''}`}
            aria-pressed={d === date}
            onClick={() => onSelect(d)}>
            <small>{weekdayShort(weekdayOf(d), locale)}</small>
            <b className="num">{parseDateKey(d).day}</b>
            <em>{isClosedDay(d, settings) ? t('closed') : t('visitsCount', { n })}</em>
          </button>
        );
      })}
    </div>
  );
}
