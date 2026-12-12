/**
 * Syrian mobile number rules.
 *
 * Accepted forms (spaces and dashes are ignored):
 *   09XXXXXXXX        local, 10 digits
 *   +9639XXXXXXXX     international
 *   9639XXXXXXXX      international without the plus
 *
 * Accepted operator prefixes are listed in `SYRIAN_PHONE_PREFIXES`.
 */
export const SYRIAN_PHONE_PREFIXES = [
  '093',
  '094',
  '095',
  '096',
  '098',
  '099',
] as const;

/** Length of the canonical local form (09XXXXXXXX). */
export const SYRIAN_PHONE_LENGTH = 10;

const COUNTRY_CODE = '+963';

export const syrianPhoneMessages = {
  required: 'رقم الهاتف مطلوب',
  digitsOnly:
    'رقم الهاتف يجب أن يحتوي على أرقام فقط، ويمكن أن يبدأ بـ +963',
  badStart: 'رقم الهاتف يجب أن يبدأ بـ 09 أو +963',
  tooShort: `رقم الهاتف يجب أن يتكون من ${SYRIAN_PHONE_LENGTH} أرقام`,
  tooLong: `رقم الهاتف يجب أن يتكون من ${SYRIAN_PHONE_LENGTH} أرقام فقط`,
  badPrefix: `مقدمة رقم الهاتف غير صالحة. المقدمات المقبولة: ${SYRIAN_PHONE_PREFIXES.join('، ')}`,
} as const;

/** Arabic keyboards can produce ٠-٩ (and ۰-۹); treat them as 0-9. */
export function toWesternDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660)
    )
    .replace(/[۰-۹]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06f0)
    );
}

function compact(phone: string): string {
  return toWesternDigits(phone).replace(/[\s-]/g, '');
}

/**
 * Canonical local form (`09XXXXXXXX`) when the input uses a +963 / 963 prefix;
 * otherwise the input with spaces, dashes and Arabic digits cleaned up.
 * Safe to call on any string, valid or not.
 */
export function normalizeSyrianPhone(phone: string | null | undefined): string {
  if (!phone) return '';

  let normalized = compact(phone.trim());

  if (normalized.startsWith(COUNTRY_CODE)) {
    normalized = `0${normalized.slice(COUNTRY_CODE.length)}`;
  } else if (normalized.startsWith('963')) {
    normalized = `0${normalized.slice(3)}`;
  }

  return normalized;
}

export function countPhoneDigits(phone: string | null | undefined): number {
  return toWesternDigits(phone ?? '').replace(/\D/g, '').length;
}

/**
 * First problem with the number, or `null` when it is a valid Syrian mobile.
 *
 * Built for live feedback: the prefix is judged as soon as three digits exist
 * (no need to finish typing), and a half-typed "+963" is "incomplete", not
 * "invalid".
 */
export function getSyrianPhoneNumberValidationError(
  phone: string | null | undefined
): string | null {
  const trimmed = toWesternDigits((phone ?? '').trim());

  if (!trimmed) return syrianPhoneMessages.required;

  const flat = compact(trimmed);

  // "+", "+9", "+96": the user is still typing the country code.
  if (flat.length < COUNTRY_CODE.length && COUNTRY_CODE.startsWith(flat)) {
    return syrianPhoneMessages.tooShort;
  }

  if (!/^\+?\d[\d\s-]*$/.test(trimmed)) {
    return syrianPhoneMessages.digitsOnly;
  }

  const normalized = normalizeSyrianPhone(trimmed);

  // "0" or a bare country code: the next digit has not been typed yet.
  if (normalized === '0') return syrianPhoneMessages.tooShort;

  if (!normalized.startsWith('09')) return syrianPhoneMessages.badStart;

  if (
    normalized.length >= 3 &&
    !(SYRIAN_PHONE_PREFIXES as readonly string[]).includes(
      normalized.substring(0, 3)
    )
  ) {
    return syrianPhoneMessages.badPrefix;
  }

  if (normalized.length < SYRIAN_PHONE_LENGTH) {
    return syrianPhoneMessages.tooShort;
  }

  if (normalized.length > SYRIAN_PHONE_LENGTH) {
    return syrianPhoneMessages.tooLong;
  }

  return null;
}

export function validateSyrianPhoneNumber(
  phone: string | null | undefined
): boolean {
  return getSyrianPhoneNumberValidationError(phone) === null;
}
