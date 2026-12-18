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

export const minLength =
  (min: number, message: string): Validator =>
  (value) =>
    value.trim().length >= min ? null : message;

export const maxLength =
  (max: number, message: string): Validator =>
  (value) =>
    value.length <= max ? null : message;

export const sameAs =
  (getOther: () => string, message: string): Validator =>
  (value) =>
    value.trim().toLowerCase() === getOther().trim().toLowerCase() ? null : message;

export const inRange =
  (min: number, max: number, message: string): Validator =>
  (value) => {
    const number = Number(value);
    return Number.isInteger(number) && number >= min && number <= max ? null : message;
  };
