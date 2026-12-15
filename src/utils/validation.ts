export type Validator = (value: string) => string | null;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const required =
  (message: string): Validator =>
  (value) =>
    value.trim() === '' ? message : null;

export const email =
  (message: string): Validator =>
  (value) =>
    EMAIL_PATTERN.test(value.trim()) ? null : message;

export function validate(value: string, ...validators: Validator[]): string | null {
  for (const validator of validators) {
    const error = validator(value);
    if (error !== null) return error;
  }
  return null;
}
