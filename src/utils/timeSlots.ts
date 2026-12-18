export const OPENING_HOUR = 8;
export const CLOSING_HOUR = 22;

export interface TimeSlot {
  value: string;
  label: string;
}

const pad = (n: number): string => String(n).padStart(2, '0');

export function formatTime(hours: number, minutes: number): string {
  const period = hours < 12 ? 'am' : 'pm';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${pad(minutes)} ${period}`;
}

export function createTimeSlots(
  open = OPENING_HOUR,
  close = CLOSING_HOUR,
  stepMinutes = 30,
  lastBookingBeforeClose = 60
): TimeSlot[] {
  const slots: TimeSlot[] = [];

  for (let total = open * 60; total <= close * 60 - lastBookingBeforeClose; total += stepMinutes) {
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    slots.push({ value: `${pad(hours)}:${pad(minutes)}`, label: formatTime(hours, minutes) });
  }

  return slots;
}

export function toDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isPastSlot(slot: string, dateValue: string, now: Date): boolean {
  if (dateValue !== toDateInputValue(now)) return dateValue < toDateInputValue(now);

  const [hours, minutes] = slot.split(':').map(Number);
  return hours * 60 + minutes <= now.getHours() * 60 + now.getMinutes();
}
