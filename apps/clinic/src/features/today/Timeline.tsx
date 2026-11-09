import type { Appointment, Clinic, ClinicSettings, DateKey, Doctor, Minutes } from '@clinic/core';
import { findService, isClosedDay, needsAttention } from '@clinic/core';
import { useEffect, useRef } from 'react';

import { useFormat } from '@/hooks/useClinic';
import { useI18n } from '@/i18n/I18nProvider';

import { accentVar } from '../appointments/accent';
import styles from './Timeline.module.css';

/** Pixels per minute: one hour = 96px. */
const PPM = 1.6;

export function Timeline({
  date,
  doctors,
  appointments,
  settings,
  now,
  highlightId,
  onOpen,
}: {
  date: DateKey;
  doctors: readonly { doctor: Doctor; clinic: Clinic }[];
  appointments: readonly Appointment[];
  settings: ClinicSettings;
  now: { date: DateKey; minutes: Minutes };
  highlightId?: string | null;
  onOpen: (id: string) => void;
}) {
  const { t } = useI18n();
  const f = useFormat();
  const wrap = useRef<HTMLDivElement>(null);
  const { openMin, closeMin } = settings;
  const height = (closeMin - openMin) * PPM;
  const closed = isClosedDay(date, settings);
  const showNow = date === now.date && now.minutes >= openMin && now.minutes <= closeMin;
  const hours: Minutes[] = [];
  for (let m = openMin; m <= closeMin; m += 60) hours.push(m);

  // Scroll to "now" when today's schedule first appears.
  useEffect(() => {
    if (wrap.current && date === now.date)
      wrap.current.scrollTop = Math.max(0, (now.minutes - openMin) * PPM - 120);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the day changes
  }, [date]);

  return (
    <div className="card">
      <div className="card-h">
        <h3>{t('schedule')}</h3>
        <small>{t('scheduleHint')}</small>
      </div>
      <div className={styles.wrap} ref={wrap}>
        <div
          className={styles.grid}
          style={{ gridTemplateColumns: `68px repeat(${doctors.length}, minmax(150px, 1fr))` }}>
          <div className={styles.corner} />
          {doctors.map(({ doctor, clinic }) => (
            <div
              key={doctor.id}
              className={styles.head}
              style={{ ['--cc' as string]: accentVar(clinic) }}>
              <span className={styles.avatar}>
                {f
                  .l(doctor.name)
                  .replace(/^(د\.|ד״ר|Dr\.)\s*/, '')
                  .charAt(0)}
              </span>
              <span>
                <b>{f.l(doctor.name)}</b>
                <small>
                  {f.l(clinic.shortName)} · {f.l(doctor.role)}
                </small>
              </span>
            </div>
          ))}
          <div className={styles.axis} style={{ height }}>
            {hours.map((m) => (
              <span key={m} className="num ltr" style={{ top: (m - openMin) * PPM }}>
                {f.time(m)}
              </span>
            ))}
          </div>
          {doctors.map(({ doctor, clinic }) => (
            <div
              key={doctor.id}
              className={`${styles.col} ${closed ? styles.closed : ''}`}
              style={{ height }}>
              {appointments
                .filter((a) => a.doctorId === doctor.id && a.status !== 'cancelled')
                .map((a) => {
                  const service = findService(clinic, a.serviceId);
                  const h = a.durationMin * PPM - 3;
                  const flag = needsAttention(a.flags);
                  return (
                    <button
                      key={a.id}
                      className={`${styles.block} ${styles[a.status] ?? ''} ${highlightId === a.id ? styles.flash : ''}`}
                      style={{
                        top: (a.startMin - openMin) * PPM + 1,
                        height: h,
                        ['--cc' as string]: accentVar(clinic),
                      }}
                      onClick={() => onOpen(a.id)}
                      title={`${a.patient.name} · ${service ? f.l(service.name) : ''}`}>
                      {h < 40 ? (
                        <span className={styles.line}>
                          <b>{a.patient.name}</b>
                          <span className="num ltr">{f.time(a.startMin, true)}</span>
                          {flag ? <i className={styles.flag} aria-label={t('kpiAlerts')} /> : null}
                        </span>
                      ) : (
                        <>
                          <span className={styles.line}>
                            <span className="num ltr">{f.time(a.startMin)}</span>
                            {flag ? (
                              <i className={styles.flag} aria-label={t('kpiAlerts')} />
                            ) : null}
                          </span>
                          <b>{a.patient.name}</b>
                          {h > 62 && service ? <small>{f.l(service.name)}</small> : null}
                        </>
                      )}
                    </button>
                  );
                })}
              {showNow ? (
                <div className={styles.now} style={{ top: (now.minutes - openMin) * PPM }} />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
