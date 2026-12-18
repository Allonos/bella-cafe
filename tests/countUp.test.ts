import { animateCount, onFirstVisible, parseStat } from '../src/ui/countUp.js';

function placeAt(element: Element, top: number): void {
  element.getBoundingClientRect = () => ({ top, bottom: top + 100 }) as DOMRect;
}

describe('count up', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('parseStat splits the number from its suffix', () => {
    expect(parseStat('50K')).toEqual({ value: 50, suffix: 'K' });
    expect(parseStat(' 16 ')).toEqual({ value: 16, suffix: '' });
    expect(parseStat('4.5★')).toEqual({ value: 4.5, suffix: '★' });
    expect(parseStat('many')).toBeNull();
  });

  test('animateCount goes from 0 up to the original value', () => {
    const element = document.createElement('span');
    element.textContent = '50K';

    animateCount(element, 1000);
    expect(element.textContent).toBe('0K');

    jest.advanceTimersByTime(300);
    const middle = parseInt(element.textContent ?? '', 10);
    expect(middle).toBeGreaterThan(0);
    expect(middle).toBeLessThan(50);

    jest.advanceTimersByTime(1000);
    expect(element.textContent).toBe('50K');
  });

  test('onFirstVisible waits for scrolling and runs only once', () => {
    const element = document.createElement('div');
    const callback = jest.fn();
    placeAt(element, 2000);

    onFirstVisible(element, callback);
    window.dispatchEvent(new Event('scroll'));
    expect(callback).not.toHaveBeenCalled();

    placeAt(element, 300);
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('scroll'));
    expect(callback).toHaveBeenCalledTimes(1);
  });

  test('onFirstVisible runs straight away when already on screen', () => {
    const element = document.createElement('div');
    const callback = jest.fn();
    placeAt(element, 100);

    onFirstVisible(element, callback);
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
