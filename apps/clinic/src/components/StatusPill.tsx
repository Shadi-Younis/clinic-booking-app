import type { AppointmentStatus } from '@clinic/core';
import { STATUS_LABEL } from '@clinic/core';

import { useI18n } from '@/i18n/I18nProvider';

import styles from './StatusPill.module.css';

export function StatusPill({ status }: { status: AppointmentStatus }) {
  const { t } = useI18n();
  return <span className={`${styles.pill} ${styles[status]}`}>{t(STATUS_LABEL[status])}</span>;
}
