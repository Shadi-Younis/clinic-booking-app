import type { Catalog, Clinic, Doctor, Service } from '../types/catalog';

export const findClinic = (catalog: Catalog, clinicId: string): Clinic | undefined =>
  catalog.clinics.find((c) => c.id === clinicId);

export const findService = (clinic: Clinic, serviceId: string): Service | undefined =>
  clinic.services.find((s) => s.id === serviceId);

export function findDoctor(
  catalog: Catalog,
  doctorId: string,
): { doctor: Doctor; clinic: Clinic } | undefined {
  for (const clinic of catalog.clinics) {
    const doctor = clinic.doctors.find((d) => d.id === doctorId);
    if (doctor) return { doctor, clinic };
  }
  return undefined;
}

/** Throws if the catalog has duplicate ids — run in tests to keep config honest. */
export function assertCatalogIntegrity(catalog: Catalog): void {
  const seen = new Set<string>();
  const check = (kind: string, id: string) => {
    const key = `${kind}:${id}`;
    if (seen.has(key)) throw new Error(`Duplicate ${kind} id "${id}" in catalog`);
    seen.add(key);
  };
  for (const clinic of catalog.clinics) {
    check('clinic', clinic.id);
    clinic.doctors.forEach((d) => check('doctor', d.id));
    clinic.services.forEach((s) => check(`service@${clinic.id}`, s.id));
    if (clinic.doctors.length === 0) throw new Error(`Clinic "${clinic.id}" has no doctors`);
  }
}
