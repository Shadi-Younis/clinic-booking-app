import type { Appointment } from '@clinic/core';
import { findClinic, findService, formatIsraeliMobile, sortByTime } from '@clinic/core';
import { useMemo, useState } from 'react';

import { Icon } from '@/components/Icon';
import { StatusPill } from '@/components/StatusPill';
import { useData } from '@/data/DataProvider';
import { accentVar } from '@/features/appointments/accent';
import { ClinicFilter } from '@/features/today/ClinicFilter';
import { useActiveClinics, useClinicNow, useFormat } from '@/hooks/useClinic';
import { useI18n } from '@/i18n/I18nProvider';

import styles from './ListView.module.css';

export function ListView({
  appointments,
  onOpen,
}: {
  appointments: readonly Appointment[];
  onOpen: (id: string) => void;
}) {
  const { t } = useI18n();
  const f = useFormat();
  const { catalog } = useData();
  const now = useClinicNow();
  const clinics = useActiveClinics();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    return sortByTime(
      appointments.filter(
        (a) =>
          a.date >= now.date &&
          clinics.some((c) => c.id === a.clinicId) &&
          (filter === 'all' || a.clinicId === filter) &&
          (!q ||
            a.patient.name.toLowerCase().includes(q) ||
            a.code.toLowerCase().includes(q) ||
            (digits.length >= 3 && a.patient.phone.includes(digits))),
      ),
    );
  }, [appointments, now.date, clinics, filter, query]);

  let lastDate = '';
  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>{t('navList')}</h1>
          <p>{t('listSubtitle')}</p>
        </div>
        <label className={styles.search}>
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search')}
            aria-label={t('search')}
          />
        </label>
      </div>
      <ClinicFilter value={filter} onChange={setFilter} />
      <div className="card" style={{ overflow: 'auto' }}>
        {rows.length === 0 ? (
          <div className="empty">{t('noResults')}</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('colTime')}</th>
                <th>{t('colPatient')}</th>
                <th>{t('colTreatment')}</th>
                <th className={styles.wide}>{t('colDoctor')}</th>
                <th>{t('colStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.flatMap((a) => {
                const clinic = findClinic(catalog, a.clinicId);
                const service = clinic && findService(clinic, a.serviceId);
                const doctor = clinic?.doctors.find((d) => d.id === a.doctorId);
                const out = [];
                if (a.date !== lastDate) {
                  lastDate = a.date;
                  const rel = f.day(a.date);
                  out.push(
                    <tr key={`g-${a.date}`} className={styles.group}>
                      <td colSpan={5}>
                        {rel === f.date(a.date) ? rel : `${rel} · ${f.date(a.date)}`}
                      </td>
                    </tr>,
                  );
                }
                out.push(
                  <tr
                    key={a.id}
                    className={styles.row}
                    onClick={() => onOpen(a.id)}
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && onOpen(a.id)}>
                    <td className="num">
                      <span className="ltr">{f.time(a.startMin)}</span>
                    </td>
                    <td>
                      <b>{a.patient.name}</b>
                      <div className={`${styles.phone} num ltr`}>
                        {formatIsraeliMobile(a.patient.phone)}
                      </div>
                    </td>
                    <td>
                      <span
                        className={styles.service}
                        style={{ ['--cc' as string]: clinic ? accentVar(clinic) : 'var(--muted)' }}>
                        <i className="dot" />
                        {service ? f.l(service.name) : '—'}
                      </span>
                    </td>
                    <td className={styles.wide}>{doctor ? f.l(doctor.name) : '—'}</td>
                    <td>
                      <StatusPill status={a.status} />
                    </td>
                  </tr>,
                );
                return out;
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
