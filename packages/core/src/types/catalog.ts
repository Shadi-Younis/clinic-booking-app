import type { Localized } from './common';

/** Which pre-visit questionnaire a service uses. Add a kind here + a schema in intake/. */
export const INTAKE_KINDS = ['none', 'pain', 'teeth', 'weight', 'body', 'face'] as const;
export type IntakeKind = (typeof INTAKE_KINDS)[number];

export type ClinicIcon = 'tooth' | 'scale' | 'sparkle';

export interface Doctor {
  readonly id: string;
  readonly name: Localized;
  readonly role: Localized;
}

export interface Service {
  readonly id: string;
  readonly name: Localized;
  readonly description: Localized;
  /** Default duration in minutes; clinics can override it in settings. */
  readonly durationMin: number;
  /** Display price — free text so clinics can write "from ₪150" or "Free". */
  readonly price: Localized;
  readonly intake: IntakeKind;
  /** Shown with a priority badge and offered the nearest slot first. */
  readonly priority?: boolean;
}

export interface Clinic {
  readonly id: string;
  readonly name: Localized;
  readonly shortName: Localized;
  readonly description: Localized;
  readonly icon: ClinicIcon;
  /** Theme accent token name (resolved by each app's theme). */
  readonly accent: 'dental' | 'slim' | 'aesthetics';
  readonly doctors: readonly Doctor[];
  readonly services: readonly Service[];
}

export interface Catalog {
  readonly brand: {
    readonly name: Localized;
    readonly tagline: Localized;
    readonly phone: string;
    readonly address: Localized;
  };
  readonly clinics: readonly Clinic[];
}
