import type { Appointment, AppointmentStatus } from '@clinic/core';
import {
  availableTransitions,
  findClinic,
  findService,
  formatIsraeliMobile,
  SAFETY_FLAG_LABEL,
} from '@clinic/core';

import { SidePanel } from '@/components/SidePanel';
import { StatusPill } from '@/components/StatusPill';
import { ToothChart } from '@/components/ToothChart';
import { useData } from '@/data/DataProvider';
import { useFormat } from '@/hooks/useClinic';
import type { AnyKey } from '@/i18n/I18nProvider';
import { useI18n } from '@/i18n/I18nProvider';

import { accentVar } from './accent';
import styles from './Drawer.module.css';
import { useIntakeRows } from './IntakeSummary';

const ACTION: Record<AppointmentStatus, { label: AnyKey; className: string }> = {
  confirmed: { label: 'actConfirm', className: 'btn ok' },
  arrived: { label: 'actArrived', className: 'btn' },
  done: { label: 'actDone', className: 'btn ok' },
  noshow: { label: 'actNoshow', className: 'btn ghost' },
  cancelled: { label: 'actCancel', className: 'btn ghost' },
  pending: { label: 'actRestore', className: 'btn ghost' },
};

export function AppointmentDrawer({
  appointment: a,
  busy,
  onClose,
  onStatus,
}: {
  appointment: Appointment | null;
  busy: boolean;
  onClose: () => void;
  onStatus: (id: string, status: AppointmentStatus) => void;
}) {
  const { t } = useI18n();
  const f = useFormat();
  const { catalog } = useData();
  const rows = useIntakeRows(a?.intake ?? { kind: 'none' });
  if (!a) return null;
  const clinic = findClinic(catalog, a.clinicId);
  const service = clinic && findService(clinic, a.serviceId);
  const doctor = clinic?.doctors.find((d) => d.id === a.doctorId);
  const pain = a.intake.kind === 'pain' ? a.intake : null;
  const teeth = a.intake.kind === 'pain' || a.intake.kind === 'teeth' ? a.intake.teeth : [];
  const actions = availableTransitions(a.status, 'staff');

  return (
    <SidePanel
      open
      onClose={onClose}
      title={a.patient.name}
      closeLabel={t('close')}
      accent={clinic ? accentVar(clinic) : undefined}
      header={
        <div className={styles.meta}>
          <StatusPill status={a.status} />
          <span className="num ltr">{formatIsraeliMobile(a.patient.phone)}</span>
          <span className={styles.code}>{a.code}</span>
        </div>
      }
      footer={
        actions.length
          ? actions.map((s) => (
              <button
                key={s}
                disabled={busy}
                className={ACTION[s].className}
                onClick={() => onStatus(a.id, s)}>
                {t(s === 'cancelled' && a.status === 'pending' ? 'actDecline' : ACTION[s].label)}
              </button>
            ))
          : undefined
      }>
      {a.flags.urgent ? (
        <div className="alert bad" role="alert">
          {pain?.swelling === 'yes' ? t('urgentSwelling') : t('urgentPain')}
        </div>
      ) : null}
      {a.flags.safety.length ? (
        <div className="alert warn" role="alert" style={{ marginTop: 10 }}>
          {t('safetyReview', { list: f.list(a.flags.safety.map((s) => t(SAFETY_FLAG_LABEL[s]))) })}
        </div>
      ) : null}

      <section className={styles.sec}>
        <h4>{t('visit')}</h4>
        <dl className={styles.kv}>
          <dt>{t('treatment')}</dt>
          <dd>{service ? f.l(service.name) : '—'}</dd>
          <dt>{t('clinic')}</dt>
          <dd>{clinic ? f.l(clinic.name) : '—'}</dd>
          <dt>{t('doctor')}</dt>
          <dd>{doctor ? f.l(doctor.name) : '—'}</dd>
          <dt>{t('day')}</dt>
          <dd>{f.date(a.date)}</dd>
          <dt>{t('time')}</dt>
          <dd className="num">
            <span className="ltr">
              {f.time(a.startMin)} – {f.time(a.startMin + a.durationMin)}
            </span>{' '}
            ({a.durationMin} {t('minutesShort')})
          </dd>
          <dt>{t('source')}</dt>
          <dd>{a.source === 'app' ? t('sourceApp') : t('sourceDesk')}</dd>
        </dl>
      </section>

      {teeth.length ? (
        <section className={styles.sec}>
          <h4>{t('toothChart')}</h4>
          <ToothChart selected={teeth} />
        </section>
      ) : null}

      {pain ? (
        <section className={styles.sec}>
          <h4>{t('painScale')}</h4>
          <div className={styles.painbar}>
            {Array.from({ length: 10 }, (_, i) => (
              <i
                key={i}
                style={
                  i < pain.level
                    ? {
                        background:
                          pain.level >= 7
                            ? 'var(--bad)'
                            : pain.level >= 4
                              ? 'var(--warn)'
                              : 'var(--ok)',
                      }
                    : undefined
                }
              />
            ))}
          </div>
        </section>
      ) : null}

      {rows.length ? (
        <section className={styles.sec}>
          <h4>{t('intakeTitle')}</h4>
          <dl className={styles.kv}>
            {rows.map(([k, v, tone]) => (
              <div key={k} style={{ display: 'contents' }}>
                <dt>{t(k)}</dt>
                <dd
                  style={
                    tone
                      ? { color: tone === 'bad' ? 'var(--bad)' : 'var(--warn)', fontWeight: 600 }
                      : undefined
                  }>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {a.note ? (
        <section className={styles.sec}>
          <h4>{t('note')}</h4>
          <p className={styles.note}>{a.note}</p>
        </section>
      ) : null}
    </SidePanel>
  );
}
