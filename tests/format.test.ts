import { formatPrice, ordinal, parsePrice, pluralize, roundPrice } from '../src/utils/format.js';

describe('format utils', () => {
  test('formatPrice always shows two decimals', () => {
    expect(formatPrice(5)).toBe('$5.00');
    expect(formatPrice(12.5)).toBe('$12.50');
    expect(formatPrice(3.456, '€')).toBe('€3.46');
  });

  test('parsePrice reads numbers from text and returns null for invalid text', () => {
    expect(parsePrice('$12.99')).toBe(12.99);
    expect(parsePrice('200+ Menu Items')).toBe(200);
    expect(parsePrice('free')).toBeNull();
  });

  test('roundPrice fixes floating point sums', () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    expect(roundPrice(0.1 + 0.2)).toBe(0.3);
  });

  test('pluralize picks the right word form', () => {
    expect(pluralize(1, 'item')).toBe('1 item');
    expect(pluralize(3, 'item')).toBe('3 items');
    expect(pluralize(2, 'person', 'people')).toBe('2 people');
  });

  test('ordinal adds st, nd, rd or th', () => {
    expect([1, 2, 3, 4, 10].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '10th']);
    expect([11, 12, 13].map(ordinal)).toEqual(['11th', '12th', '13th']);
    expect([21, 22, 23, 101, 111].map(ordinal)).toEqual(['21st', '22nd', '23rd', '101st', '111th']);
  });
});
