import type { Catalog, Clinic, Service } from '../types/catalog';
import type { ClinicModuleSettings, ClinicSettings, ServiceSettings } from '../types/settings';

/** Settings a fresh installation starts with: everything on, catalog durations. */
export function createDefaultSettings(catalog: Catalog): ClinicSettings {
  return {
    brandName: '',
    openMin: 9 * 60,
    closeMin: 19 * 60,
    closedWeekdays: [5],
    clinics: Object.fromEntries(
      catalog.clinics.map((clinic) => [
        clinic.id,
        {
          enabled: true,
          services: Object.fromEntries(
            clinic.services.map((s) => [s.id, { enabled: true, durationMin: s.durationMin }]),
          ),
        },
      ]),
    ),
  };
}

const moduleOf = (settings: ClinicSettings, clinicId: string): ClinicModuleSettings | undefined =>
  settings.clinics[clinicId];

export function serviceSettings(
  settings: ClinicSettings,
  clinic: Clinic,
  service: Service,
): ServiceSettings {
  return (
    moduleOf(settings, clinic.id)?.services[service.id] ?? {
      enabled: true,
      durationMin: service.durationMin,
    }
  );
}

export const isClinicEnabled = (settings: ClinicSettings, clinicId: string): boolean =>
  moduleOf(settings, clinicId)?.enabled ?? true;

export const activeClinics = (catalog: Catalog, settings: ClinicSettings): Clinic[] =>
  catalog.clinics.filter((c) => isClinicEnabled(settings, c.id));

export const activeServices = (settings: ClinicSettings, clinic: Clinic): Service[] =>
  clinic.services.filter((s) => serviceSettings(settings, clinic, s).enabled);

export const serviceDuration = (
  settings: ClinicSettings,
  clinic: Clinic,
  service: Service,
): number => serviceSettings(settings, clinic, service).durationMin;
