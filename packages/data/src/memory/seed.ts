import type { Appointment, Catalog, ClinicSettings, DateKey, Intake } from '@clinic/core';
import {
  addDays,
  computeFlags,
  createIntake,
  generateBookingCode,
  isClosedDay,
} from '@clinic/core';

/** Deterministic PRNG so the demo looks the same all day. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DEMO_PATIENTS = [
  'محمد عثمان',
  'سلمى جبارين',
  'יוסף מסארווה',
  'هبة زعبي',
  'נועה כהן',
  'رهف خليل',
  'דניאל לוי',
  'لينا عواد',
  'מיכל פרץ',
  'كريم حسن',
  'ميار ناصر',
  'יואב שחר',
  'سارة إبراهيم',
  'طارق عيسى',
  'תמר אבידן',
  'إياد حمدان',
  'علا دراوشة',
  'مجد طه',
];

function sampleIntake(intake: Intake['kind'], rnd: () => number): Intake {
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)]!;
  const base = createIntake(intake);
  switch (base.kind) {
    case 'pain':
      return {
        ...base,
        teeth: [pick([16, 26, 36, 46, 37, 47, 14, 24])],
        level: 3 + Math.floor(rnd() * 7),
        since: pick(['today', 'days2to3', 'week'] as const),
        triggers: [pick(['cold', 'sweet', 'biting', 'night'] as const)],
        swelling: rnd() < 0.15 ? 'yes' : 'no',
      };
    case 'teeth':
      return { ...base, teeth: [pick([15, 25, 35, 45, 36, 46, 11, 21])] };
    case 'weight': {
      const weightKg = 62 + Math.floor(rnd() * 56);
      return {
        ...base,
        weightKg,
        heightCm: 155 + Math.floor(rnd() * 30),
        goalKg: Math.max(50, weightKg - 6 - Math.floor(rnd() * 20)),
        goal: 'lose',
      };
    }
    case 'body':
      return { ...base, areas: [pick(['abdomen', 'flanks', 'glutes', 'arms'] as const)] };
    case 'face':
      return {
        ...base,
        areas: [pick(['forehead', 'frownLines', 'lips', 'cheeks'] as const)],
        firstTime: 'no',
        pregnant: rnd() < 0.06 ? 'yes' : 'no',
        bloodThinners: rnd() < 0.1 ? 'yes' : 'no',
      };
    default:
      return base;
  }
}

/** Realistic demo calendar for today and the next few days. */
export function seedAppointments(params: {
  catalog: Catalog;
  settings: ClinicSettings;
  today: DateKey;
  nowMinutes: number;
  days?: number;
}): Appointment[] {
  const rnd = mulberry32(Number(params.today.replaceAll('-', '')));
  const out: Appointment[] = [];
  const createdAt = Date.now();
  for (let d = 0; d < (params.days ?? 4); d++) {
    const date = addDays(params.today, d);
    if (isClosedDay(date, params.settings)) continue;
    const density = d === 0 ? 0.68 : d === 1 ? 0.5 : 0.32;
    for (const clinic of params.catalog.clinics) {
      for (const doctor of clinic.doctors) {
        let t = params.settings.openMin + Math.floor(rnd() * 3) * 15;
        for (;;) {
          const service = clinic.services[Math.floor(rnd() * clinic.services.length)]!;
          if (t + service.durationMin > params.settings.closeMin) break;
          if (rnd() < density) {
            const end = t + service.durationMin;
            const status =
              d > 0
                ? rnd() < 0.6
                  ? 'confirmed'
                  : 'pending'
                : end <= params.nowMinutes
                  ? rnd() < 0.9
                    ? 'done'
                    : 'noshow'
                  : t <= params.nowMinutes
                    ? 'arrived'
                    : rnd() < 0.78
                      ? 'confirmed'
                      : 'pending';
            const intake = sampleIntake(service.intake, rnd);
            const phone = `05${Math.floor(rnd() * 9)}${String(Math.floor(rnd() * 1e7)).padStart(7, '0')}`;
            out.push({
              id: `seed-${date}-${doctor.id}-${t}`,
              code: generateBookingCode('MR', rnd),
              clinicId: clinic.id,
              serviceId: service.id,
              doctorId: doctor.id,
              date,
              startMin: t,
              durationMin: service.durationMin,
              status,
              patient: {
                uid: `demo-${out.length}`,
                name: DEMO_PATIENTS[Math.floor(rnd() * DEMO_PATIENTS.length)]!,
                phone,
              },
              intake,
              note: '',
              flags: computeFlags(intake),
              source: rnd() < 0.7 ? 'app' : 'desk',
              createdAt,
              updatedAt: createdAt,
            });
            t = end + (rnd() < 0.55 ? 0 : 15);
          } else {
            t += 30;
          }
        }
      }
    }
  }
  return out;
}
