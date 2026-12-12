import { authCopy } from './copy';

export const PASSWORD_MIN_LENGTH = 8;

export type PasswordRuleId = 'length' | 'letter' | 'digit';

type PasswordRule = {
  id: PasswordRuleId;
  test: (password: string) => boolean;
};

// Latin + Arabic letters; Arabic-Indic digits count as digits.
const LETTER = /[A-Za-z؀-ۿ]/;
const DIGIT = /[0-9٠-٩۰-۹]/;

/**
 * Minimum rules to register. The backend only enforces the length; the other
 * two keep trivially guessable passwords out. Add or remove entries here and
 * the checklist, the schema message and the strength gate all follow.
 */
export const passwordRules: readonly PasswordRule[] = [
  { id: 'length', test: (password) => password.length >= PASSWORD_MIN_LENGTH },
  { id: 'letter', test: (password) => LETTER.test(password) },
  { id: 'digit', test: (password) => DIGIT.test(password) },
];

export type PasswordRuleResult = {
  id: PasswordRuleId;
  label: string;
  message: string;
  passed: boolean;
};

export function evaluatePasswordRules(password: string): PasswordRuleResult[] {
  return passwordRules.map((rule) => ({
    id: rule.id,
    label: authCopy.password.rules[rule.id],
    message: authCopy.password.ruleErrors[rule.id],
    passed: rule.test(password),
  }));
}

export function meetsPasswordRules(password: string): boolean {
  return passwordRules.every((rule) => rule.test(password));
}

export type PasswordStrengthLevel = 'weak' | 'fair' | 'good' | 'strong';

export type PasswordStrength = {
  level: PasswordStrengthLevel;
  /** 0.25 → 1, drives the width of the bar. */
  ratio: number;
};

const levels: readonly PasswordStrength[] = [
  { level: 'weak', ratio: 0.25 },
  { level: 'fair', ratio: 0.5 },
  { level: 'good', ratio: 0.75 },
  { level: 'strong', ratio: 1 },
];

const COMMON_PASSWORDS = new Set([
  '12345678',
  '123456789',
  '1234567890',
  '0123456789',
  '987654321',
  '11111111',
  '00000000',
  '12341234',
  'abcd1234',
  'abc12345',
  'a1234567',
  'aa123456',
  '1q2w3e4r',
  'qwerty123',
  'qwertyuiop',
  'password',
  'password1',
  'password123',
  'iloveyou',
  'admin123',
  'welcome1',
  'letmein1',
]);

const SEQUENCES = [
  '0123456789',
  'abcdefghijklmnopqrstuvwxyz',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
];

function isPredictable(password: string): boolean {
  const lower = password.toLowerCase();

  if (COMMON_PASSWORDS.has(lower)) return true;
  if (/^(.)\1+$/.test(lower)) return true;

  const reversed = [...lower].reverse().join('');
  return SEQUENCES.some(
    (sequence) => sequence.includes(lower) || sequence.includes(reversed)
  );
}

/**
 * Strength of a password that already meets the minimum rules. Length and
 * character variety each add a step; predictable passwords stay at "weak"
 * however long they are.
 */
export function getPasswordStrength(password: string): PasswordStrength {
  if (isPredictable(password)) return levels[0];

  const classes = [
    /[a-z]/,
    /[A-Z]/,
    DIGIT,
    // Symbols and non-Latin letters.
    /[^A-Za-z0-9٠-٩۰-۹]/,
  ].filter((pattern) => pattern.test(password)).length;

  const score =
    (password.length >= 10 ? 1 : 0) +
    (password.length >= 14 ? 1 : 0) +
    (classes >= 3 ? 1 : 0) +
    (classes >= 4 ? 1 : 0);

  return levels[Math.min(score, levels.length - 1)];
}
