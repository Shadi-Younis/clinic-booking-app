import type { Appointment } from '@clinic/core';
import {
  findClinic,
  findService,
  isActive,
  needsAttention,
  SAFETY_FLAG_LABEL,
  sortByTime,
} from '@clinic/core';

import { Icon } from '@/components/Icon';
import { useData } from '@/data/DataProvider';
import { useFormat } from '@/hooks/useClinic';
import { useI18n } from '@/i18n/I18nProvider';

import { accentVar } from '../appointments/accent';
import styles from './Today.module.css';

function useDescribe() {
  const { catalog } = useData();
  const f = useFormat();
  return (a: Appointment) => {
    const clinic = findClinic(catalog, a.clinicId);
    const service = clinic && findService(clinic, a.serviceId);
    return {
      accent: clinic ? accentVar(clinic) : 'var(--muted)',
      line: `${service ? f.l(service.name) : ''} · ${f.day(a.date)} ${f.time(a.startMin)}`,
    };
  };
}

export function PendingPanel({
  appointments,
  onOpen,
  onDecide,
}: {
  appointments: readonly Appointment[];
  onOpen: (id: string) => void;
  onDecide: (id: string, status: 'confirmed' | 'cancelled') => void;
}) {
  const { t } = useI18n();
  const describe = useDescribe();
  const pending = sortByTime(appointments.filter((a) => a.status === 'pending'));
  return (
    <section className="card" aria-labelledby="pending-h">
      <div className="card-h">
        <h3 id="pending-h">{t('kpiPending')}</h3>
        <small className="num">{pending.length}</small>
      </div>
      <div className={styles.list}>
        {pending.length === 0 ? <div className="empty">{t('allConfirmed')}</div> : null}
        {pending.slice(0, 6).map((a) => {
          const d = describe(a);
          return (
            <div key={a.id} className={styles.item} style={{ ['--cc' as string]: d.accent }}>
              <button onClick={() => onOpen(a.id)} style={{ textAlign: 'start', minWidth: 0 }}>
                <b>
                  <i className="dot" />
                  {a.patient.name}
                </b>
                <small className="num">{d.line}</small>
              </button>
              <span className={styles.acts}>
                <button
                  className={`${styles.mini} ${styles.ok}`}
                  onClick={() => onDecide(a.id, 'confirmed')}
                  aria-label={t('confirm')}
                  title={t('confirm')}>
                  <Icon name="check" size={17} />
                </button>
                <button
                  className={`${styles.mini} ${styles.no}`}
                  onClick={() => onDecide(a.id, 'cancelled')}
                  aria-label={t('decline')}
                  title={t('decline')}>
                  <Icon name="close" size={17} />
                </button>
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function AlertsPanel({
  appointments,
  onOpen,
}: {
  appointments: readonly Appointment[];
  onOpen: (id: string) => void;
}) {
  const { t } = useI18n();
  const describe = useDescribe();
  const flagged = sortByTime(
    appointments.filter((a) => isActive(a.status) && needsAttention(a.flags)),
  ).slice(0, 6);
  return (
    <section className="card" aria-labelledby="alerts-h">
      <div className="card-h">
        <h3 id="alerts-h">{t('kpiAlerts')}</h3>
        <small>{t('beforeVisit')}</small>
      </div>
      <div className={styles.list}>
        {flagged.length === 0 ? <div className="empty">{t('noAlerts')}</div> : null}
        {flagged.map((a) => {
          const d = describe(a);
          const pain = a.intake.kind === 'pain' ? a.intake : null;
          return (
            <button
              key={a.id}
              className={styles.item}
              style={{ ['--cc' as string]: d.accent, gridTemplateColumns: '1fr' }}
              onClick={() => onOpen(a.id)}>
              <span>
                <b>
                  <i className="dot" />
                  {a.patient.name}
                </b>
                <small className="num">{d.line}</small>
                <span className={styles.tags}>
                  {a.flags.urgent && pain ? (
                    <span className={styles.tag}>
                      {pain.swelling === 'yes' ? t('swellingTag') : t('painTag', { n: pain.level })}
                    </span>
                  ) : null}
                  {a.flags.safety.map((s) => (
                    <span key={s} className={`${styles.tag} ${styles.w}`}>
                      {t(SAFETY_FLAG_LABEL[s])}
                    </span>
                  ))}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
