import type { Appointment, DateKey } from '@clinic/core';
import { addDays, weekdayName, weekdayOf } from '@clinic/core';
import { useMemo, useState } from 'react';

import { Icon } from '@/components/Icon';
import { ClinicFilter } from '@/features/today/ClinicFilter';
import { KpiRow } from '@/features/today/KpiRow';
import { AlertsPanel, PendingPanel } from '@/features/today/Panels';
import { Timeline } from '@/features/today/Timeline';
import styles from '@/features/today/Today.module.css';
import { WeekStrip } from '@/features/today/WeekStrip';
import { useActiveClinics, useClinicNow, useFormat, useSettings } from '@/hooks/useClinic';
import { useI18n } from '@/i18n/I18nProvider';

export function TodayView({
  appointments,
  highlightId,
  onOpen,
  onDecide,
}: {
  appointments: readonly Appointment[];
  highlightId: string | null;
  onOpen: (id: string) => void;
  onDecide: (id: string, status: 'confirmed' | 'cancelled') => void;
}) {
  const { t, locale } = useI18n();
  const f = useFormat();
  const now = useClinicNow();
  const settings = useSettings();
  const clinics = useActiveClinics();
  const [date, setDate] = useState<DateKey>(now.date);
  const [filter, setFilter] = useState<string>('all');

  const visible = useMemo(
    () =>
      appointments.filter(
        (a) =>
          clinics.some((c) => c.id === a.clinicId) && (filter === 'all' || a.clinicId === filter),
      ),
    [appointments, clinics, filter],
  );
  const day = useMemo(() => visible.filter((a) => a.date === date), [visible, date]);
  const upcoming = useMemo(() => visible.filter((a) => a.date >= now.date), [visible, now.date]);
  const doctors = useMemo(
    () =>
      clinics
        .filter((c) => filter === 'all' || c.id === filter)
        .flatMap((clinic) => clinic.doctors.map((doctor) => ({ doctor, clinic }))),
    [clinics, filter],
  );

  if (!settings) return null;
  const title =
    date === now.date
      ? t('titleToday')
      : date === addDays(now.date, 1)
        ? t('titleTomorrow')
        : t('titleDay', { day: weekdayName(weekdayOf(date), locale) });
  const live = day.filter((a) => a.status !== 'cancelled');

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>{title}</h1>
          <p className="num">
            {t('daySubtitle', { date: f.date(date), n: live.length, m: doctors.length })}
          </p>
        </div>
        <div className={styles.nav}>
          <button
            className="icon-btn"
            onClick={() => setDate(addDays(date, -7))}
            aria-label={t('prevWeek')}>
            <Icon name="back" />
          </button>
          <button className="btn ghost sm" onClick={() => setDate(now.date)}>
            {t('today')}
          </button>
          <button
            className="icon-btn"
            onClick={() => setDate(addDays(date, 7))}
            aria-label={t('nextWeek')}>
            <Icon name="forward" />
          </button>
        </div>
      </div>
      <WeekStrip
        date={date}
        today={now.date}
        appointments={visible}
        settings={settings}
        onSelect={setDate}
      />
      <KpiRow appointments={day} doctorCount={doctors.length} settings={settings} />
      <ClinicFilter value={filter} onChange={setFilter} />
      <div className={styles.grid}>
        <Timeline
          date={date}
          doctors={doctors}
          appointments={day}
          settings={settings}
          now={now}
          highlightId={highlightId}
          onOpen={onOpen}
        />
        <div className={styles.side}>
          <PendingPanel appointments={upcoming} onOpen={onOpen} onDecide={onDecide} />
          <AlertsPanel appointments={upcoming} onOpen={onOpen} />
        </div>
      </div>
    </>
  );
}
