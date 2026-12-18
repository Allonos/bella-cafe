import { dayOfYear, getGreeting, getPartOfDay, yearsSince } from '../src/utils/time.js';

describe('time utils', () => {
  test('getPartOfDay splits the day by hour', () => {
    expect(getPartOfDay(5)).toBe('morning');
    expect(getPartOfDay(11)).toBe('morning');
    expect(getPartOfDay(12)).toBe('afternoon');
    expect(getPartOfDay(17)).toBe('evening');
    expect(getPartOfDay(22)).toBe('night');
    expect(getPartOfDay(0)).toBe('night');
  });

  test('getGreeting gives a message for each part of the day', () => {
    expect(getGreeting(9)).toBe('Good morning! The coffee is fresh.');
    expect(getGreeting(14)).toContain('afternoon');
    expect(getGreeting(19)).toContain('evening');
    expect(getGreeting(2)).toContain('8am');
  });

  test('dayOfYear counts from 1 January, including leap years', () => {
    expect(dayOfYear(new Date(2026, 0, 1))).toBe(1);
    expect(dayOfYear(new Date(2026, 1, 1))).toBe(32);
    expect(dayOfYear(new Date(2026, 11, 31, 23, 59))).toBe(365);
    expect(dayOfYear(new Date(2028, 11, 31))).toBe(366);
  });

  test('yearsSince subtracts years', () => {
    expect(yearsSince(2016, new Date(2026, 5, 1))).toBe(10);
  });
});
