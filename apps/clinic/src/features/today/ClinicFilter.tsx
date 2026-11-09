import { useFormat, useActiveClinics } from '@/hooks/useClinic';
import { useI18n } from '@/i18n/I18nProvider';

import { accentVar } from '../appointments/accent';

export type ClinicFilterValue = 'all' | string;

export function ClinicFilter({
  value,
  onChange,
}: {
  value: ClinicFilterValue;
  onChange: (v: ClinicFilterValue) => void;
}) {
  const { t } = useI18n();
  const f = useFormat();
  const clinics = useActiveClinics();
  return (
    <div
      className="chips"
      role="radiogroup"
      aria-label={t('allClinics')}
      style={{ marginBottom: 14 }}>
      <button className="chip" aria-pressed={value === 'all'} onClick={() => onChange('all')}>
        {t('allClinics')}
      </button>
      {clinics.map((c) => (
        <button
          key={c.id}
          className="chip"
          aria-pressed={value === c.id}
          onClick={() => onChange(c.id)}
          style={{ ['--cc' as string]: accentVar(c) }}>
          <i className="dot" />
          {f.l(c.shortName)}
        </button>
      ))}
    </div>
  );
}
