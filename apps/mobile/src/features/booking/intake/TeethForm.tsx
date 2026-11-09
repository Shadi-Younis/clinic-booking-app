import { listSeparator } from '@clinic/core';

import { AppText, Field } from '@/components/ui';
import { useI18n } from '@/i18n/I18nProvider';
import { colors } from '@/theme';

import { ToothChart } from '../components/ToothChart';

/** Shared by the "teeth" and "pain" questionnaires. */
export function TeethPicker({
  teeth,
  onChange,
}: {
  teeth: readonly number[];
  onChange: (t: number[]) => void;
}) {
  const { t, locale } = useI18n();
  const sorted = [...teeth].sort((a, b) => a - b);
  return (
    <Field label={t('whereExactly')} hint={t('tapTooth')}>
      <ToothChart
        selected={teeth}
        onToggle={(n) => onChange(teeth.includes(n) ? teeth.filter((x) => x !== n) : [...teeth, n])}
      />
      <AppText variant="caption" color={colors.muted} align="center" numeric>
        {sorted.length
          ? t('teethSelected', { list: sorted.join(listSeparator(locale)) })
          : t('teethNone')}
      </AppText>
    </Field>
  );
}
