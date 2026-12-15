import { email, required, validate } from '../src/utils/validation.js';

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
});
