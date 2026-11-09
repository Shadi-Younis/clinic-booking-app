import type { IntakeOfKind } from '@clinic/core';
import {
  BMI_LABEL,
  bmi,
  bmiCategory,
  BODY_AREAS,
  BODY_LIMITS,
  CONDITIONS,
  FACE_AREAS,
  LIMITS,
  OPTION_LABELS,
  PAIN_SINCE,
  PAIN_TRIGGERS,
  WEIGHT_GOALS,
  YES_NO,
} from '@clinic/core';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText, ChipGroup, Field, Notice } from '@/components/ui';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme';

import { PainScale } from '../components/PainScale';
import { Stepper } from '../components/Stepper';
import { TeethPicker } from './TeethForm';
import type { IntakeFormProps } from './types';

function useYesNo() {
  const { t } = useI18n();
  return (k: (typeof YES_NO)[number]) => (k === 'yes' ? t('yes') : t('no'));
}

export function TeethForm({ value, onChange }: IntakeFormProps<'teeth'>) {
  return <TeethPicker teeth={value.teeth} onChange={(teeth) => onChange({ ...value, teeth })} />;
}

export function PainForm({ value, onChange }: IntakeFormProps<'pain'>) {
  const { t, locale } = useI18n();
  const yesNo = useYesNo();
  const set = (patch: Partial<IntakeOfKind<'pain'>>) => onChange({ ...value, ...patch });
  return (
    <>
      <TeethPicker teeth={value.teeth} onChange={(teeth) => set({ teeth })} />
      <Field label={t('painQuestion')}>
        <PainScale value={value.level} onChange={(level) => set({ level })} />
      </Field>
      <Field label={t('sinceQuestion')}>
        <ChipGroup
          options={PAIN_SINCE}
          label={(k) => OPTION_LABELS.painSince[k][locale]}
          value={value.since}
          onChange={(v) => set({ since: v as typeof value.since })}
        />
      </Field>
      <Field label={t('triggersQuestion')} hint={t('selectAll')}>
        <ChipGroup
          options={PAIN_TRIGGERS}
          label={(k) => OPTION_LABELS.painTriggers[k][locale]}
          value={value.triggers}
          onChange={(v) => set({ triggers: v as typeof value.triggers })}
        />
      </Field>
      <Field label={t('swellingQuestion')} hint={t('safetyRequired')}>
        <ChipGroup
          options={YES_NO}
          label={yesNo}
          value={value.swelling}
          dangerOption="yes"
          onChange={(v) => set({ swelling: v as typeof value.swelling })}
        />
      </Field>
      {value.swelling === 'yes' ? <Notice tone="danger" message={t('swellingAlert')} /> : null}
    </>
  );
}

export function WeightForm({ value, onChange }: IntakeFormProps<'weight'>) {
  const { t, locale } = useI18n();
  const set = (patch: Partial<IntakeOfKind<'weight'>>) => onChange({ ...value, ...patch });
  const index = bmi(value.weightKg, value.heightCm);
  const category = bmiCategory(index);
  const tone = {
    underweight: colors.info,
    healthy: colors.success,
    overweight: colors.warning,
    obesity: colors.danger,
  }[category];
  const diff = value.weightKg - value.goalKg;
  return (
    <>
      <AppText variant="body" color={colors.muted} style={styles.lead}>
        {t('weightLead')}
      </AppText>
      <Stepper
        label={t('currentWeight')}
        unit={t('kg')}
        value={value.weightKg}
        min={BODY_LIMITS.WEIGHT_KG.MIN}
        max={BODY_LIMITS.WEIGHT_KG.MAX}
        onChange={(weightKg) => set({ weightKg })}
      />
      <Stepper
        label={t('height')}
        unit={t('cm')}
        value={value.heightCm}
        min={BODY_LIMITS.HEIGHT_CM.MIN}
        max={BODY_LIMITS.HEIGHT_CM.MAX}
        onChange={(heightCm) => set({ heightCm })}
      />
      <Stepper
        label={t('goalWeight')}
        unit={t('kg')}
        value={value.goalKg}
        min={BODY_LIMITS.GOAL_KG.MIN}
        max={BODY_LIMITS.GOAL_KG.MAX}
        onChange={(goalKg) => set({ goalKg })}
      />
      <View style={styles.bmiRow}>
        {[
          [t('bmi'), index.toFixed(1)],
          [t('category'), t(BMI_LABEL[category])],
          [t('goal'), `${diff > 0 ? '−' : ''}${Math.abs(diff)} ${t('kg')}`],
        ].map(([label, val], i) => (
          <View key={label} style={styles.bmiCell}>
            <AppText variant="micro" color={colors.muted}>
              {label}
            </AppText>
            <AppText
              variant={i === 1 ? 'label' : 'heading'}
              color={i < 2 ? tone : colors.ink}
              numeric>
              {val}
            </AppText>
          </View>
        ))}
      </View>
      <Field label={t('goalQuestion')}>
        <ChipGroup
          options={WEIGHT_GOALS}
          label={(k) => OPTION_LABELS.weightGoals[k][locale]}
          value={value.goal}
          onChange={(v) => set({ goal: v as typeof value.goal })}
        />
      </Field>
      <Field label={t('conditionsQuestion')} hint={t('conditionsHint')}>
        <ChipGroup
          options={CONDITIONS}
          label={(k) => OPTION_LABELS.conditions[k][locale]}
          value={value.conditions}
          onChange={(v) => set({ conditions: v as typeof value.conditions })}
        />
      </Field>
    </>
  );
}

export function BodyForm({ value, onChange }: IntakeFormProps<'body'>) {
  const { t, locale } = useI18n();
  return (
    <Field label={t('bodyAreasQuestion')} hint={t('pickSeveral')}>
      <ChipGroup
        options={BODY_AREAS}
        label={(k) => OPTION_LABELS.bodyAreas[k][locale]}
        value={value.areas}
        onChange={(v) => onChange({ ...value, areas: v as typeof value.areas })}
      />
    </Field>
  );
}

export function FaceForm({ value, onChange }: IntakeFormProps<'face'>) {
  const { t, locale } = useI18n();
  const yesNo = useYesNo();
  const set = (patch: Partial<IntakeOfKind<'face'>>) => onChange({ ...value, ...patch });
  return (
    <>
      <Field label={t('faceAreasQuestion')} hint={t('pickSeveral')}>
        <ChipGroup
          options={FACE_AREAS}
          label={(k) => OPTION_LABELS.faceAreas[k][locale]}
          value={value.areas}
          onChange={(v) => set({ areas: v as typeof value.areas })}
        />
      </Field>
      <Field label={t('firstTimeQuestion')}>
        <ChipGroup
          options={YES_NO}
          label={(k) => (k === 'yes' ? t('firstTimeYes') : t('firstTimeNo'))}
          value={value.firstTime}
          onChange={(v) => set({ firstTime: v as typeof value.firstTime })}
        />
      </Field>
      <Field label={t('pregnantQuestion')} hint={t('safetyRequired')}>
        <ChipGroup
          options={YES_NO}
          label={yesNo}
          value={value.pregnant}
          dangerOption="yes"
          onChange={(v) => set({ pregnant: v as typeof value.pregnant })}
        />
      </Field>
      {value.pregnant === 'yes' ? <Notice tone="warning" message={t('pregnantAlert')} /> : null}
      <Field label={t('thinnersQuestion')} hint={t('thinnersHint')}>
        <ChipGroup
          options={YES_NO}
          label={yesNo}
          value={value.bloodThinners}
          dangerOption="yes"
          onChange={(v) => set({ bloodThinners: v as typeof value.bloodThinners })}
        />
      </Field>
      {value.bloodThinners === 'yes' ? (
        <Notice tone="warning" message={t('thinnersAlert')} />
      ) : null}
      <Field label={t('allergies')} hint={t('optional')}>
        <TextInput
          value={value.allergies}
          onChangeText={(allergies) => set({ allergies })}
          placeholder={t('allergiesPlaceholder')}
          placeholderTextColor={colors.muted}
          maxLength={LIMITS.ALLERGY_MAX}
          style={styles.input}
        />
      </Field>
    </>
  );
}

const styles = StyleSheet.create({
  lead: { marginBottom: spacing.md },
  bmiRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  bmiCell: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: 2,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.ink,
    textAlign: 'auto',
  },
});
