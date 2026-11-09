import { BMI_CUTOFFS } from '../constants/triage';

export type BmiCategory = 'underweight' | 'healthy' | 'overweight' | 'obesity';

export const bmi = (weightKg: number, heightCm: number): number => weightKg / (heightCm / 100) ** 2;

export function bmiCategory(value: number): BmiCategory {
  if (value < BMI_CUTOFFS.UNDER) return 'underweight';
  if (value < BMI_CUTOFFS.HEALTHY) return 'healthy';
  if (value < BMI_CUTOFFS.OVER) return 'overweight';
  return 'obesity';
}
