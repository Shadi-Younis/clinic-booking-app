import type { Appointment, ClinicSettings } from '@clinic/core';
import { isActive, needsAttention } from '@clinic/core';

import { useI18n } from '@/i18n/I18nProvider';

import styles from './Today.module.css';

export function KpiRow({
  appointments,
  doctorCount,
  settings,
}: {
  appointments: readonly Appointment[];
  doctorCount: number;
  settings: ClinicSettings;
}) {
  const { t } = useI18n();
  const live = appointments.filter((a) => a.status !== 'cancelled');
  const pending = live.filter((a) => a.status === 'pending').length;
  const alerts = live.filter((a) => isActive(a.status) && needsAttention(a.flags)).length;
  const capacity = doctorCount * (settings.closeMin - settings.openMin);
  const used = live.reduce((sum, a) => sum + a.durationMin, 0);
  const occupancy = capacity ? Math.min(100, Math.round((used / capacity) * 100)) : 0;
  return (
    <div className={styles.kpis}>
      <div className={styles.kpi}>
        <small>{t('kpiVisits')}</small>
        <b className="num">{live.length}</b>
        <span>
          {t('kpiVisitsSub', {
            done: live.filter((a) => a.status === 'done').length,
            here: live.filter((a) => a.status === 'arrived').length,
          })}
        </span>
      </div>
      <div className={`${styles.kpi} ${pending ? styles.warn : ''}`}>
        <small>{t('kpiPending')}</small>
        <b className="num">{pending}</b>
        <span>{t('kpiPendingSub')}</span>
      </div>
      <div className={`${styles.kpi} ${alerts ? styles.bad : ''}`}>
        <small>{t('kpiAlerts')}</small>
        <b className="num">{alerts}</b>
        <span>{t('kpiAlertsSub')}</span>
      </div>
      <div className={styles.kpi}>
        <small>{t('kpiUtilisation')}</small>
        <b className="num">{occupancy}%</b>
        <div
          className={styles.bar}
          role="meter"
          aria-valuenow={occupancy}
          aria-valuemin={0}
          aria-valuemax={100}>
          <i style={{ width: `${occupancy}%` }} />
        </div>
      </div>
    </div>
  );
}
