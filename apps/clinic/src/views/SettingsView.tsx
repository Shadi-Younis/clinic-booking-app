import type { ClinicSettings, Weekday } from '@clinic/core';
import { SCHEDULING, serviceSettings, weekdayShort } from '@clinic/core';
import { useState } from 'react';

import { Icon } from '@/components/Icon';
import { useToast } from '@/components/Toasts';
import { useData } from '@/data/DataProvider';
import { accentVar } from '@/features/appointments/accent';
import { useFormat, useSettings } from '@/hooks/useClinic';
import { useI18n } from '@/i18n/I18nProvider';

import styles from './SettingsView.module.css';

const WEEKDAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6];
const HOURS = Array.from({ length: (23 - 6) * 2 + 1 }, (_, i) => 6 * 60 + i * 30);

function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={styles.switch}
      onClick={onToggle}
    />
  );
}

export function SettingsView() {
  const { t, locale } = useI18n();
  const f = useFormat();
  const toast = useToast();
  const { repos, catalog } = useData();
  const settings = useSettings();
  const [brand, setBrand] = useState<string | null>(null);
  if (!settings) return null;

  const save = async (next: ClinicSettings) => {
    if (next.openMin >= next.closeMin) return toast(t('openBeforeClose'), 'info');
    try {
      await repos.settings.save(next);
      toast(t('saved'));
    } catch {
      toast(t('errorGeneric'), 'info');
    }
  };
  const setClinic = (clinicId: string, patch: Partial<ClinicSettings['clinics'][string]>) => {
    const current = settings.clinics[clinicId] ?? { enabled: true, services: {} };
    void save({
      ...settings,
      clinics: { ...settings.clinics, [clinicId]: { ...current, ...patch } },
    });
  };

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>{t('navSettings')}</h1>
          <p>{t('settingsSubtitle')}</p>
        </div>
      </div>
      <div className={styles.note}>
        <Icon name="grid" />
        <span>
          <b>{t('modularTitle')}</b> {t('modularBody')}
        </span>
      </div>

      <section className="card" style={{ marginBottom: 16 }}>
        <div className="card-h">
          <h3>{t('general')}</h3>
        </div>
        <div className={styles.general}>
          <div className="field">
            <label htmlFor="s-brand">{t('clinicName')}</label>
            <input
              id="s-brand"
              className="input"
              maxLength={80}
              value={brand ?? settings.brandName}
              placeholder={f.l(catalog.brand.name)}
              onChange={(e) => setBrand(e.target.value)}
              onBlur={() => {
                if (brand !== null && brand !== settings.brandName)
                  void save({ ...settings, brandName: brand.trim() });
                setBrand(null);
              }}
            />
          </div>
          {(['openMin', 'closeMin'] as const).map((key) => (
            <div className="field" key={key}>
              <label htmlFor={`s-${key}`}>{t(key === 'openMin' ? 'opens' : 'closes')}</label>
              <select
                id={`s-${key}`}
                className="select"
                value={settings[key]}
                onChange={(e) => void save({ ...settings, [key]: Number(e.target.value) })}>
                {HOURS.map((m) => (
                  <option key={m} value={m}>
                    {f.time(m)}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <div className="field">
            <span className="lbl">{t('daysOff')}</span>
            <div className="chips">
              {WEEKDAYS.map((d) => {
                const off = settings.closedWeekdays.includes(d);
                return (
                  <button
                    key={d}
                    className="chip"
                    aria-pressed={off}
                    onClick={() =>
                      void save({
                        ...settings,
                        closedWeekdays: off
                          ? settings.closedWeekdays.filter((x) => x !== d)
                          : [...settings.closedWeekdays, d],
                      })
                    }>
                    {weekdayShort(d, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className={styles.modules}>
        {catalog.clinics.map((clinic) => {
          const mod = settings.clinics[clinic.id];
          const enabled = mod?.enabled ?? true;
          return (
            <section
              key={clinic.id}
              className={`${styles.module} ${enabled ? '' : styles.off}`}
              style={{ ['--cc' as string]: accentVar(clinic) }}>
              <div className={styles.moduleHead}>
                <span className={styles.badge}>
                  <Icon name={clinic.icon} size={22} />
                </span>
                <span style={{ flex: 1 }}>
                  <b>{f.l(clinic.name)}</b>
                  <small>{f.list(clinic.doctors.map((d) => f.l(d.name)))}</small>
                </span>
                <Switch
                  on={enabled}
                  label={t('enable', { name: f.l(clinic.name) })}
                  onToggle={() => setClinic(clinic.id, { enabled: !enabled })}
                />
              </div>
              <div className={styles.services}>
                {clinic.services.map((service) => {
                  const s = serviceSettings(settings, clinic, service);
                  const update = (patch: Partial<typeof s>) =>
                    setClinic(clinic.id, {
                      services: { ...(mod?.services ?? {}), [service.id]: { ...s, ...patch } },
                    });
                  return (
                    <div key={service.id} className={styles.service}>
                      <span>{f.l(service.name)}</span>
                      <select
                        className="select"
                        style={{ width: 'auto' }}
                        value={s.durationMin}
                        aria-label={t('durationOf', { name: f.l(service.name) })}
                        onChange={(e) => update({ durationMin: Number(e.target.value) })}>
                        {SCHEDULING.ALLOWED_DURATIONS_MIN.map((m) => (
                          <option key={m} value={m}>
                            {m} {t('minutesShort')}
                          </option>
                        ))}
                      </select>
                      <Switch
                        on={s.enabled}
                        label={t('enable', { name: f.l(service.name) })}
                        onToggle={() => update({ enabled: !s.enabled })}
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
