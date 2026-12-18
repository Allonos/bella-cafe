import {
  email,
  inRange,
  maxLength,
  minLength,
  required,
  sameAs,
  validate,
} from '../src/utils/validation.js';

describe('validation', () => {
  const requiredName = required('Name is required');
  const validEmail = email('Email is invalid');

  test('required rejects empty and whitespace-only values', () => {
    expect(requiredName('')).toBe('Name is required');
    expect(requiredName('   ')).toBe('Name is required');
    expect(requiredName('Anna')).toBeNull();
  });

  test('email accepts valid addresses and rejects invalid ones', () => {
    expect(validEmail('anna@cafe.com')).toBeNull();
    expect(validEmail('  anna@cafe.com  ')).toBeNull();
    expect(validEmail('anna@cafe')).toBe('Email is invalid');
    expect(validEmail('anna cafe.com')).toBe('Email is invalid');
  });

  test('validate returns the first failing message', () => {
    expect(validate('', requiredName, validEmail)).toBe('Name is required');
    expect(validate('nope', requiredName, validEmail)).toBe('Email is invalid');
    expect(validate('a@b.co', requiredName, validEmail)).toBeNull();
  });

  test('minLength and maxLength check the text length', () => {
    expect(minLength(2, 'Too short')(' A ')).toBe('Too short');
    expect(minLength(2, 'Too short')('Al')).toBeNull();
    expect(maxLength(5, 'Too long')('Coffee')).toBe('Too long');
    expect(maxLength(5, 'Too long')('Latte')).toBeNull();
  });

  test('sameAs compares with another value that is read at check time', () => {
    let original = 'anna@cafe.com';
    const confirm = sameAs(() => original, 'Does not match');

    expect(confirm('ANNA@cafe.com ')).toBeNull();
    original = 'other@cafe.com';
    expect(confirm('anna@cafe.com')).toBe('Does not match');
  });

  test('inRange accepts whole numbers between min and max', () => {
    const guests = inRange(1, 12, 'Out of range');
    expect(guests('4')).toBeNull();
    expect(guests('12')).toBeNull();
    expect(guests('0')).toBe('Out of range');
    expect(guests('13')).toBe('Out of range');
    expect(guests('2.5')).toBe('Out of range');
    expect(guests('two')).toBe('Out of range');
  });
});
