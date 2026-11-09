import type { Minutes, Weekday } from './common';

export interface ServiceSettings {
  readonly enabled: boolean;
  readonly durationMin: number;
}

export interface ClinicModuleSettings {
  readonly enabled: boolean;
  /** Keyed by service id. Missing entries fall back to catalog defaults. */
  readonly services: Readonly<Record<string, ServiceSettings>>;
}

/** Everything a clinic owner can change from the dashboard without a release. */
export interface ClinicSettings {
  /** Custom display name; empty string means "use the catalog brand name". */
  readonly brandName: string;
  readonly openMin: Minutes;
  readonly closeMin: Minutes;
  readonly closedWeekdays: readonly Weekday[];
  /** Keyed by clinic id. */
  readonly clinics: Readonly<Record<string, ClinicModuleSettings>>;
}
