import {
  createTimeSlots,
  formatTime,
  isPastSlot,
  toDateInputValue,
} from '../src/utils/timeSlots.js';

describe('time slots', () => {
  test('formatTime uses a 12-hour clock', () => {
    expect(formatTime(8, 0)).toBe('8:00 am');
    expect(formatTime(12, 30)).toBe('12:30 pm');
    expect(formatTime(21, 0)).toBe('9:00 pm');
    expect(formatTime(0, 5)).toBe('12:05 am');
  });

  test('createTimeSlots goes every 30 minutes until an hour before closing', () => {
    const slots = createTimeSlots();
    expect(slots[0]).toEqual({ value: '08:00', label: '8:00 am' });
    expect(slots[1].value).toBe('08:30');
    expect(slots[slots.length - 1]).toEqual({ value: '21:00', label: '9:00 pm' });
    expect(slots).toHaveLength(27);
  });

  test('toDateInputValue gives the YYYY-MM-DD format a date input expects', () => {
    expect(toDateInputValue(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  test('isPastSlot only blocks times that already passed today', () => {
    const now = new Date(2026, 11, 18, 14, 10);
    expect(isPastSlot('14:00', '2026-12-18', now)).toBe(true);
    expect(isPastSlot('14:30', '2026-12-18', now)).toBe(false);
    expect(isPastSlot('08:00', '2026-12-19', now)).toBe(false);
    expect(isPastSlot('20:00', '2026-12-17', now)).toBe(true);
  });
});
