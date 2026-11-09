import { describe, expect, it } from 'vitest';

import {
  activeClinics,
  activeServices,
  assertCatalogIntegrity,
  createDefaultSettings,
  DEFAULT_CATALOG,
  INTAKE_KINDS,
  LOCALES,
  serviceDuration,
} from '../src';

describe('default catalog', () => {
  it('has unique ids and at least one doctor per clinic', () => {
    expect(() => assertCatalogIntegrity(DEFAULT_CATALOG)).not.toThrow();
  });

  it('translates every visible string into every locale', () => {
    for (const clinic of DEFAULT_CATALOG.clinics) {
      for (const locale of LOCALES) {
        expect(clinic.name[locale]).toBeTruthy();
        clinic.services.forEach((s) => expect(s.name[locale]).toBeTruthy());
        clinic.doctors.forEach((d) => expect(d.name[locale]).toBeTruthy());
      }
    }
  });

  it('only uses known intake kinds', () => {
    const all = DEFAULT_CATALOG.clinics.flatMap((c) => c.services.map((s) => s.intake));
    all.forEach((kind) => expect(INTAKE_KINDS).toContain(kind));
  });
});

describe('settings modules', () => {
  it('hides a disabled clinic and service and applies duration overrides', () => {
    const base = createDefaultSettings(DEFAULT_CATALOG);
    const dental = DEFAULT_CATALOG.clinics[0]!;
    const settings = {
      ...base,
      clinics: {
        ...base.clinics,
        slim: { ...base.clinics.slim!, enabled: false },
        dental: {
          enabled: true,
          services: {
            ...base.clinics.dental!.services,
            whitening: { enabled: false, durationMin: 60 },
            pain: { enabled: true, durationMin: 20 },
          },
        },
      },
    };
    expect(activeClinics(DEFAULT_CATALOG, settings).map((c) => c.id)).toEqual([
      'dental',
      'aesthetics',
    ]);
    expect(activeServices(settings, dental).map((s) => s.id)).not.toContain('whitening');
    expect(serviceDuration(settings, dental, dental.services[0]!)).toBe(20);
  });
});
