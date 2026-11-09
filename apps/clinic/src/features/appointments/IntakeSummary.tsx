import type { Intake } from '@clinic/core';
import { BMI_LABEL, bmi, bmiCategory, OPTION_LABELS, painLevelLabel } from '@clinic/core';

import { useFormat } from '@/hooks/useClinic';
import type { AnyKey } from '@/i18n/I18nProvider';
import { useI18n } from '@/i18n/I18nProvider';

type Row = [AnyKey, string, 'bad' | 'warn' | null];

/** Turns any intake into label/value rows for staff. One switch per intake kind. */
export function useIntakeRows(intake: Intake): Row[] {
  const { t, locale } = useI18n();
  const f = useFormat();
  const yn = (v: 'yes' | 'no' | null) => (v === 'yes' ? t('yes') : v === 'no' ? t('no') : '—');
  switch (intake.kind) {
    case 'none':
      return [];
    case 'teeth':
      return intake.teeth.length
        ? [['intakeTeeth', f.list([...intake.teeth].sort().map(String)), null]]
        : [];
    case 'pain':
      return [
        ...(intake.teeth.length
          ? ([['intakeTeeth', f.list([...intake.teeth].sort().map(String)), null]] as Row[])
          : []),
        [
          'intakePain',
          `${intake.level}/10 · ${t(painLevelLabel(intake.level))}`,
          intake.level >= 7 ? 'bad' : null,
        ],
        ...(intake.since
          ? ([['intakeSince', OPTION_LABELS.painSince[intake.since][locale], null]] as Row[])
          : []),
        ...(intake.triggers.length
          ? ([
              [
                'intakeTriggers',
                f.list(intake.triggers.map((k) => OPTION_LABELS.painTriggers[k][locale])),
                null,
              ],
            ] as Row[])
          : []),
        ['intakeSwelling', yn(intake.swelling), intake.swelling === 'yes' ? 'bad' : null],
      ];
    case 'weight': {
      const index = bmi(intake.weightKg, intake.heightCm);
      return [
        ['intakeBody', `${intake.weightKg} ${t('kg')} · ${intake.heightCm} ${t('cm')}`, null],
        ['bmi', `${index.toFixed(1)} · ${t(BMI_LABEL[bmiCategory(index)])}`, null],
        [
          'intakeGoal',
          `${intake.goalKg} ${t('kg')}${intake.goal ? ` · ${OPTION_LABELS.weightGoals[intake.goal][locale]}` : ''}`,
          null,
        ],
        ...(intake.conditions.length
          ? ([
              [
                'intakeConditions',
                f.list(intake.conditions.map((k) => OPTION_LABELS.conditions[k][locale])),
                'warn',
              ],
            ] as Row[])
          : []),
      ];
    }
    case 'body':
      return intake.areas.length
        ? [
            [
              'intakeAreas',
              f.list(intake.areas.map((k) => OPTION_LABELS.bodyAreas[k][locale])),
              null,
            ],
          ]
        : [];
    case 'face':
      return [
        ...(intake.areas.length
          ? ([
              [
                'intakeAreas',
                f.list(intake.areas.map((k) => OPTION_LABELS.faceAreas[k][locale])),
                null,
              ],
            ] as Row[])
          : []),
        ['intakeFirstTime', yn(intake.firstTime), null],
        ['intakePregnant', yn(intake.pregnant), intake.pregnant === 'yes' ? 'warn' : null],
        [
          'intakeThinners',
          yn(intake.bloodThinners),
          intake.bloodThinners === 'yes' ? 'warn' : null,
        ],
        ...(intake.allergies ? ([['intakeAllergies', intake.allergies, 'warn']] as Row[]) : []),
      ];
  }
}
