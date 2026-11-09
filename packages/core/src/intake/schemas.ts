import { z } from 'zod';

import { LIMITS } from '../constants/app';
import { BODY_LIMITS, PAIN_SCALE } from '../constants/triage';
import type { IntakeKind } from '../types/catalog';
import {
  BODY_AREAS,
  CONDITIONS,
  FACE_AREAS,
  PAIN_SINCE,
  PAIN_TRIGGERS,
  WEIGHT_GOALS,
  YES_NO,
} from './options';

/** FDI two-digit tooth numbers: quadrants 1–4, teeth 1–8. */
export const TOOTH_NUMBERS = [1, 2, 3, 4].flatMap((q) =>
  [1, 2, 3, 4, 5, 6, 7, 8].map((t) => q * 10 + t),
);

const toothSchema = z
  .number()
  .int()
  .refine((n) => TOOTH_NUMBERS.includes(n), { message: 'invalid_tooth' });
const teethSchema = z.array(toothSchema).max(32);

export const NoneIntakeSchema = z.object({ kind: z.literal('none') });

export const TeethIntakeSchema = z.object({
  kind: z.literal('teeth'),
  teeth: teethSchema,
});

export const PainIntakeSchema = z.object({
  kind: z.literal('pain'),
  teeth: teethSchema,
  level: z.number().int().min(PAIN_SCALE.MIN).max(PAIN_SCALE.MAX),
  since: z.enum(PAIN_SINCE).nullable(),
  triggers: z.array(z.enum(PAIN_TRIGGERS)).max(PAIN_TRIGGERS.length),
  swelling: z.enum(YES_NO).nullable(),
});

export const WeightIntakeSchema = z.object({
  kind: z.literal('weight'),
  weightKg: z.number().min(BODY_LIMITS.WEIGHT_KG.MIN).max(BODY_LIMITS.WEIGHT_KG.MAX),
  heightCm: z.number().min(BODY_LIMITS.HEIGHT_CM.MIN).max(BODY_LIMITS.HEIGHT_CM.MAX),
  goalKg: z.number().min(BODY_LIMITS.GOAL_KG.MIN).max(BODY_LIMITS.GOAL_KG.MAX),
  goal: z.enum(WEIGHT_GOALS).nullable(),
  conditions: z.array(z.enum(CONDITIONS)).max(CONDITIONS.length),
});

export const BodyIntakeSchema = z.object({
  kind: z.literal('body'),
  areas: z.array(z.enum(BODY_AREAS)).max(BODY_AREAS.length),
});

export const FaceIntakeSchema = z.object({
  kind: z.literal('face'),
  areas: z.array(z.enum(FACE_AREAS)).max(FACE_AREAS.length),
  firstTime: z.enum(YES_NO).nullable(),
  pregnant: z.enum(YES_NO).nullable(),
  bloodThinners: z.enum(YES_NO).nullable(),
  allergies: z.string().trim().max(LIMITS.ALLERGY_MAX),
});

export const IntakeSchema = z.discriminatedUnion('kind', [
  NoneIntakeSchema,
  TeethIntakeSchema,
  PainIntakeSchema,
  WeightIntakeSchema,
  BodyIntakeSchema,
  FaceIntakeSchema,
]);

export type Intake = z.infer<typeof IntakeSchema>;
export type PainIntake = z.infer<typeof PainIntakeSchema>;
export type TeethIntake = z.infer<typeof TeethIntakeSchema>;
export type WeightIntake = z.infer<typeof WeightIntakeSchema>;
export type BodyIntake = z.infer<typeof BodyIntakeSchema>;
export type FaceIntake = z.infer<typeof FaceIntakeSchema>;
export type IntakeOfKind<K extends IntakeKind> = Extract<Intake, { kind: K }>;

/** Empty questionnaire for a given kind — the starting state of the form. */
export function createIntake<K extends IntakeKind>(kind: K): IntakeOfKind<K> {
  return emptyIntake(kind) as IntakeOfKind<K>;
}

function emptyIntake(kind: IntakeKind): Intake {
  switch (kind) {
    case 'none':
      return { kind };
    case 'teeth':
      return { kind, teeth: [] };
    case 'pain':
      return {
        kind,
        teeth: [],
        level: PAIN_SCALE.DEFAULT,
        since: null,
        triggers: [],
        swelling: null,
      };
    case 'weight':
      return {
        kind,
        weightKg: BODY_LIMITS.WEIGHT_KG.DEFAULT,
        heightCm: BODY_LIMITS.HEIGHT_CM.DEFAULT,
        goalKg: BODY_LIMITS.GOAL_KG.DEFAULT,
        goal: null,
        conditions: [],
      };
    case 'body':
      return { kind, areas: [] };
    case 'face':
      return {
        kind,
        areas: [],
        firstTime: null,
        pregnant: null,
        bloodThinners: null,
        allergies: '',
      };
  }
}

/**
 * Required answers before a patient may continue. Safety questions are mandatory:
 * swelling/fever for dental pain, pregnancy and blood thinners for injectables.
 */
export function isIntakeComplete(intake: Intake): boolean {
  switch (intake.kind) {
    case 'pain':
      return intake.swelling !== null;
    case 'face':
      return intake.pregnant !== null && intake.bloodThinners !== null;
    default:
      return true;
  }
}
