import { PAIN_URGENT_THRESHOLD } from '../constants/triage';
import type { Intake } from '../intake/schemas';
import type { AppointmentFlags, SafetyFlag } from '../types/appointment';

/** Swelling/fever or severe pain → the clinic should prioritise this patient. */
export function isUrgent(intake: Intake): boolean {
  if (intake.kind !== 'pain') return false;
  return intake.swelling === 'yes' || intake.level >= PAIN_URGENT_THRESHOLD;
}

/** Answers the treating doctor must review before an injectable treatment. */
export function safetyFlags(intake: Intake): SafetyFlag[] {
  if (intake.kind !== 'face') return [];
  const flags: SafetyFlag[] = [];
  if (intake.pregnant === 'yes') flags.push('pregnant');
  if (intake.bloodThinners === 'yes') flags.push('bloodThinners');
  if (intake.allergies.trim()) flags.push('allergy');
  return flags;
}

export const computeFlags = (intake: Intake): AppointmentFlags => ({
  urgent: isUrgent(intake),
  safety: safetyFlags(intake),
});

export const needsAttention = (flags: AppointmentFlags): boolean =>
  flags.urgent || flags.safety.length > 0;
