import type { PartOfDay } from '../types.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getPartOfDay(hour: number): PartOfDay {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

export function getGreeting(hour: number): string {
  const partOfDay = getPartOfDay(hour);

  switch (partOfDay) {
    case 'morning':
      return 'Good morning! The coffee is fresh.';
    case 'afternoon':
      return 'Good afternoon! Time for a lunch break?';
    case 'evening':
      return 'Good evening! Dessert, anyone?';
    case 'night':
      return 'Hello, night owl! We open again at 8am.';
  }
}

export function dayOfYear(date: Date): number {
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const newYearsEve = Date.UTC(date.getFullYear(), 0, 0);
  return (today - newYearsEve) / MS_PER_DAY;
}

export function yearsSince(year: number, date: Date): number {
  return date.getFullYear() - year;
}
