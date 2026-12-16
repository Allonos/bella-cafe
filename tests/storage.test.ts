import { Cart } from '../src/models/Cart.js';
import { safeParse, Store } from '../src/services/storage.js';

const parseCount = (raw: unknown): number => (typeof raw === 'number' ? raw : 0);

describe('safeParse', () => {
  test('parses valid JSON and returns null for missing or broken text', () => {
    expect(safeParse('{"a":1}')).toEqual({ a: 1 });
    expect(safeParse(null)).toBeNull();
    expect(safeParse('{broken')).toBeNull();
  });
});

describe('Store', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  test('read returns the parser default when nothing is saved', () => {
    const visits = new Store('visits', parseCount);
    expect(visits.read()).toBe(0);
  });

  test('write saves JSON text and read turns it back into a value', () => {
    const visits = new Store('visits', parseCount);
    visits.write(5);
    expect(localStorage.getItem('visits')).toBe('5');
    expect(visits.read()).toBe(5);
  });

  test('broken or wrong data falls back to the parser default', () => {
    const visits = new Store('visits', parseCount);
    localStorage.setItem('visits', '{oops');
    expect(visits.read()).toBe(0);
    localStorage.setItem('visits', '"five"');
    expect(visits.read()).toBe(0);
  });

  test('works with sessionStorage and keeps it separate from localStorage', () => {
    const tab = new Store('tab', (raw) => (typeof raw === 'string' ? raw : 'all'), sessionStorage);
    tab.write('drinks');
    expect(sessionStorage.getItem('tab')).toBe('"drinks"');
    expect(localStorage.getItem('tab')).toBeNull();
    expect(tab.read()).toBe('drinks');
  });

  test('a Cart survives a save and load through Cart.toJSON and Cart.fromJSON', () => {
    const carts = new Store('cart', Cart.fromJSON);
    const cart = new Cart();
    cart.add(9, 2);
    carts.write(cart);

    expect(localStorage.getItem('cart')).toBe('[[9,2]]');
    expect(carts.read().lines).toEqual([[9, 2]]);
  });

  test('clear removes the saved value', () => {
    const visits = new Store('visits', parseCount);
    visits.write(3);
    visits.clear();
    expect(localStorage.getItem('visits')).toBeNull();
  });

  test('write returns false when the browser refuses to save', () => {
    const visits = new Store('visits', parseCount);
    const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(visits.write(1)).toBe(false);
    spy.mockRestore();
  });

  test('subscribe reacts to storage events from other tabs for its own key only', () => {
    const visits = new Store('visits', parseCount);
    const listener = jest.fn();
    const unsubscribe = visits.subscribe(listener);

    window.dispatchEvent(new StorageEvent('storage', { key: 'visits', newValue: '7' }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'other', newValue: '1' }));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(7);

    unsubscribe();
    window.dispatchEvent(new StorageEvent('storage', { key: 'visits', newValue: '8' }));
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('Store same-tab updates', () => {
  test('subscribers in the same tab are told about write and clear', () => {
    const visits = new Store('visits', parseCount);
    const listener = jest.fn();
    const unsubscribe = visits.subscribe(listener);

    visits.write(2);
    visits.clear();
    expect(listener.mock.calls).toEqual([[2], [0]]);

    unsubscribe();
    visits.write(5);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
