import type { Price } from '../types.js';

export const CURRENCY = '$';

export function formatPrice(value: Price, currency: string = CURRENCY): string {
  return `${currency}${value.toFixed(2)}`;
}

export function parsePrice(text: string): Price | null {
  const value = parseFloat(text.replace(/[^\d.]/g, ''));
  return Number.isNaN(value) ? null : value;
}

export function roundPrice(value: number): Price {
  return Math.round(value * 100) / 100;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function ordinal(n: number): string {
  const lastTwoDigits = n % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 13) return `${n}th`;

  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}
