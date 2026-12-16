import { debounce } from '../src/utils/debounce.js';

describe('debounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('runs only once, with the last arguments, after calls stop', () => {
    const search = jest.fn();
    const debounced = debounce(search, 200);

    debounced('c');
    debounced('ca');
    jest.advanceTimersByTime(150);
    debounced('caf');
    jest.advanceTimersByTime(199);
    expect(search).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(search).toHaveBeenCalledTimes(1);
    expect(search).toHaveBeenCalledWith('caf');
  });

  test('each debounced function has its own timer', () => {
    const first = jest.fn();
    const second = jest.fn();
    const a = debounce(first, 100);
    const b = debounce(second, 100);

    a();
    b();
    jest.advanceTimersByTime(100);
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });
});
