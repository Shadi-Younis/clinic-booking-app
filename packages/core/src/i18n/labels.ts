import type { AppointmentStatus } from '../constants/status';
import type { BmiCategory } from '../intake/bmi';
import type { SafetyFlag } from '../types/appointment';
import type { MessageKey } from './ar';

/** Maps domain values to dictionary keys so UIs never hard-code labels. */
export const STATUS_LABEL: Readonly<Record<AppointmentStatus, MessageKey>> = {
  pending: 'statusPending',
  confirmed: 'statusConfirmed',
  arrived: 'statusArrived',
  done: 'statusDone',
  cancelled: 'statusCancelled',
  noshow: 'statusNoshow',
};

export const SAFETY_FLAG_LABEL: Readonly<Record<SafetyFlag, MessageKey>> = {
  pregnant: 'flagPregnant',
  bloodThinners: 'flagBloodThinners',
  allergy: 'flagAllergy',
};

export const BMI_LABEL: Readonly<Record<BmiCategory, MessageKey>> = {
  underweight: 'bmiUnderweight',
  healthy: 'bmiHealthy',
  overweight: 'bmiOverweight',
  obesity: 'bmiObesity',
};

export function painLevelLabel(level: number): MessageKey {
  if (level <= 2) return 'painMild';
  if (level <= 4) return 'painModerate';
  if (level <= 6) return 'painBothersome';
  if (level <= 8) return 'painStrong';
  return 'painSevere';
}
