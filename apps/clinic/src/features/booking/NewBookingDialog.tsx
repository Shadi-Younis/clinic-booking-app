import type { DateKey, Intake, IntakeKind, Minutes } from '@clinic/core';
import {
  activeServices,
  BookingRequestSchema,
  createIntake,
  dateRange,
  freeSlots,
  isIntakeComplete,
  LIMITS,
  SCHEDULING,
  serviceDuration,
} from '@clinic/core';
import { availabilityKey, isDataError } from '@clinic/data';
import { useMemo, useState } from 'react';

import { SidePanel } from '@/components/SidePanel';
import { useData } from '@/data/DataProvider';
import {
  useActiveClinics,
  useAvailability,
  useClinicNow,
  useFormat,
  useSettings,
} from '@/hooks/useClinic';
import type { AnyKey } from '@/i18n/I18nProvider';
import { useI18n } from '@/i18n/I18nProvider';

import styles from './NewBooking.module.css';

type YesNo = 'yes' | 'no' | null;

/** Required safety answers for a desk booking, per intake kind. */
function SafetyQuestions({ intake, onChange }: { intake: Intake; onChange: (i: Intake) => void }) {
  const { t } = useI18n();
  const Choice = ({
    value,
    set,
    label,
  }: {
    value: YesNo;
    set: (v: YesNo) => void;
    label: AnyKey;
  }) => (
    <div className="field">
      <span className="lbl">{t(label)}</span>
      <div className="chips">
        <button
          type="button"
          className="chip danger"
          aria-pressed={value === 'yes'}
          onClick={() => set(value === 'yes' ? null : 'yes')}>
          {t('yes')}
        </button>
        <button
          type="button"
          className="chip"
          aria-pressed={value === 'no'}
          onClick={() => set(value === 'no' ? null : 'no')}>
          {t('no')}
        </button>
      </div>
    </div>
  );
  if (intake.kind === 'pain')
    return (
      <Choice
        value={intake.swelling}
        label="swellingQuestion"
        set={(swelling) => onChange({ ...intake, swelling })}
      />
    );
  if (intake.kind === 'face')
    return (
      <>
        <Choice
          value={intake.pregnant}
          label="pregnantQuestion"
          set={(pregnant) => onChange({ ...intake, pregnant })}
        />
        <Choice
          value={intake.bloodThinners}
          label="thinnersQuestion"
          set={(bloodThinners) => onChange({ ...intake, bloodThinners })}
        />
      </>
    );
  return null;
}

export function NewBookingDialog({
  open,
  onClose,
  onBooked,
}: {
  open: boolean;
  onClose: () => void;
  onBooked: (name: string, id: string) => void;
}) {
  const { t } = useI18n();
  const f = useFormat();
  const { repos } = useData();
  const settings = useSettings();
  const clinics = useActiveClinics();
  const now = useClinicNow();

  const [clinicId, setClinicId] = useState<string>('');
  const [serviceId, setServiceId] = useState<string>('');
  const [doctorId, setDoctorId] = useState<string>('');
  const [date, setDate] = useState<DateKey>(now.date);
  const [startMin, setStartMin] = useState<Minutes | null>(null);
  const [intake, setIntake] = useState<Intake>(createIntake('none'));
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone', AnyKey>>>({});
  const [submitError, setSubmitError] = useState<AnyKey | null>(null);
  const [busy, setBusy] = useState(false);

  const clinic = clinics.find((c) => c.id === clinicId) ?? clinics[0];
  const services = clinic && settings ? activeServices(settings, clinic) : [];
  const service = services.find((s) => s.id === serviceId) ?? services[0];
  const doctor = clinic?.doctors.find((d) => d.id === doctorId) ?? clinic?.doctors[0];
  const duration = clinic && service && settings ? serviceDuration(settings, clinic, service) : 30;
  const days = dateRange(now.date, SCHEDULING.BOOKING_HORIZON_DAYS);
  const doctorIds = useMemo(() => (doctor ? [doctor.id] : []), [doctor]);
  const busyMap = useAvailability(doctorIds, now.date, days.at(-1) ?? now.date);
  const slots =
    settings && doctor && busyMap
      ? freeSlots({
          date,
          durationMin: duration,
          busy: busyMap.get(availabilityKey(doctor.id, date)) ?? [],
          settings,
          now,
        })
      : [];

  const resetIntake = (kind: IntakeKind) => setIntake(createIntake(kind));
  const intakeForService =
    intake.kind === service?.intake ? intake : createIntake(service?.intake ?? 'none');
  const canSave =
    !!clinic &&
    !!service &&
    !!doctor &&
    startMin !== null &&
    slots.includes(startMin) &&
    isIntakeComplete(intakeForService);

  const close = () => {
    setStartMin(null);
    setName('');
    setPhone('');
    setNote('');
    setErrors({});
    setSubmitError(null);
    onClose();
  };

  const submit = async () => {
    if (!clinic || !service || !doctor || startMin === null) return;
    const request = {
      clinicId: clinic.id,
      serviceId: service.id,
      doctorId: doctor.id,
      date,
      startMin,
      patientName: name,
      patientPhone: phone,
      intake: intakeForService,
      note,
    };
    const parsed = BookingRequestSchema.safeParse(request);
    if (!parsed.success) {
      const next: typeof errors = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'patientName') next.name = 'errorName';
        if (issue.path[0] === 'patientPhone') next.phone = 'errorPhone';
      }
      setErrors(next);
      setSubmitError('errorFix');
      return;
    }
    setBusy(true);
    setSubmitError(null);
    try {
      const appt = await repos.staffAppointments.createDeskBooking(request);
      onBooked(appt.patient.name, appt.id);
      close();
    } catch (e) {
      setSubmitError(
        isDataError(e) && e.code === 'slot_unavailable' ? 'errorSlotTaken' : 'errorGeneric',
      );
      setStartMin(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SidePanel
      open={open}
      onClose={close}
      variant="dialog"
      title={t('newBookingTitle')}
      closeLabel={t('close')}
      header={<p className={styles.hint}>{t('newBookingHint')}</p>}
      footer={
        <button className="btn gold" disabled={!canSave || busy} onClick={submit}>
          {t('saveBooking')}
        </button>
      }>
      <div className={styles.form}>
        <div className={styles.row}>
          <div className="field">
            <label htmlFor="nb-clinic">{t('chooseClinic')}</label>
            <select
              id="nb-clinic"
              className="select"
              value={clinic?.id ?? ''}
              onChange={(e) => {
                setClinicId(e.target.value);
                setServiceId('');
                setDoctorId('');
                setStartMin(null);
                resetIntake('none');
              }}>
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {f.l(c.name)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="nb-service">{t('chooseService')}</label>
            <select
              id="nb-service"
              className="select"
              value={service?.id ?? ''}
              onChange={(e) => {
                const s = services.find((x) => x.id === e.target.value);
                setServiceId(e.target.value);
                setStartMin(null);
                resetIntake(s?.intake ?? 'none');
              }}>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {f.l(s.name)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className={styles.row}>
          <div className="field">
            <label htmlFor="nb-doctor">{t('chooseDoctor')}</label>
            <select
              id="nb-doctor"
              className="select"
              value={doctor?.id ?? ''}
              onChange={(e) => {
                setDoctorId(e.target.value);
                setStartMin(null);
              }}>
              {clinic?.doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {f.l(d.name)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="nb-date">{t('chooseDate')}</label>
            <select
              id="nb-date"
              className="select"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setStartMin(null);
              }}>
              {days.map((d) => (
                <option key={d} value={d}>
                  {f.day(d)}
                  {d !== now.date && d !== days[1] ? '' : ` · ${f.date(d)}`}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <span className="lbl">
            {t('chooseTime')} · {t('visitLength', { n: duration })}
          </span>
          {slots.length ? (
            <div className={styles.slots}>
              {slots.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="chip num"
                  aria-pressed={s === startMin}
                  onClick={() => setStartMin(s)}>
                  <span className="ltr">{f.time(s, true)}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty">{t('noTimes')}</div>
          )}
        </div>
        {service && (service.intake === 'pain' || service.intake === 'face') ? (
          <fieldset className={styles.safety}>
            <legend>{t('safetyQuestions')}</legend>
            <SafetyQuestions intake={intakeForService} onChange={setIntake} />
          </fieldset>
        ) : null}
        <div className={styles.row}>
          <div className="field">
            <label htmlFor="nb-name">{t('fullName')}</label>
            <input
              id="nb-name"
              className={`input ${errors.name ? 'err' : ''}`}
              value={name}
              maxLength={LIMITS.NAME_MAX}
              autoComplete="off"
              onChange={(e) => {
                setName(e.target.value);
                setErrors((x) => ({ ...x, name: undefined }));
              }}
            />
            {errors.name ? <small className={styles.err}>{t(errors.name)}</small> : null}
          </div>
          <div className="field">
            <label htmlFor="nb-phone">{t('mobile')}</label>
            <input
              id="nb-phone"
              className={`input ${errors.phone ? 'err' : ''}`}
              value={phone}
              inputMode="tel"
              placeholder="050-000-0000"
              autoComplete="off"
              onChange={(e) => {
                setPhone(e.target.value);
                setErrors((x) => ({ ...x, phone: undefined }));
              }}
            />
            {errors.phone ? <small className={styles.err}>{t(errors.phone)}</small> : null}
          </div>
        </div>
        <div className="field">
          <label htmlFor="nb-note">{t('note')}</label>
          <textarea
            id="nb-note"
            className="input"
            rows={2}
            maxLength={LIMITS.NOTE_MAX}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        {submitError ? (
          <div className="alert bad" role="alert">
            {t(submitError)}
          </div>
        ) : null}
      </div>
    </SidePanel>
  );
}
