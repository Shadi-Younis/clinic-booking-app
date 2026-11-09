import { BodyForm, FaceForm, PainForm, TeethForm, WeightForm } from './forms';
import type { IntakeRegistry } from './types';

/**
 * Intake modules. To add a questionnaire: add its schema + kind in
 * @clinic/core (intake/schemas.ts), write a form here, register it below.
 * TypeScript fails the build until every kind has an entry.
 */
export const INTAKE_FORMS: IntakeRegistry = {
  none: null,
  teeth: TeethForm,
  pain: PainForm,
  weight: WeightForm,
  body: BodyForm,
  face: FaceForm,
};
