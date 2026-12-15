import { formatPrice, parsePrice, pluralize, roundPrice } from '../src/utils/format.js';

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
});
