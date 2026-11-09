/**
 * Israeli mobile numbers: 05X-XXX-XXXX. Accepts spaces, dashes and the
 * +972 / 972 prefixes, and normalises to the local 10-digit form.
 */
export function normalizeIsraeliMobile(input: string): string | null {
  let digits = input.replace(/[^\d+]/g, '');
  if (digits.startsWith('+972')) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith('972')) digits = `0${digits.slice(3)}`;
  return /^05\d{8}$/.test(digits) ? digits : null;
}

export const isValidIsraeliMobile = (input: string): boolean =>
  normalizeIsraeliMobile(input) !== null;

/** `0521234567` → `052-123-4567` */
export const formatIsraeliMobile = (normalized: string): string =>
  normalized.length === 10
    ? `${normalized.slice(0, 3)}-${normalized.slice(3, 6)}-${normalized.slice(6)}`
    : normalized;

/** International format required by Firebase phone auth. */
export const toE164 = (normalized: string): string => `+972${normalized.slice(1)}`;
