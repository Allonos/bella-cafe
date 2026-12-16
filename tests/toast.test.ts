import { showToast } from '../src/ui/toast.js';

describe('toast', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('creates one shared region and adds toasts to it', () => {
    showToast('First');
    showToast('Saved!', 'success');

    expect(document.querySelectorAll('.toast-region')).toHaveLength(1);
    const toasts = document.querySelectorAll('.toast');
    expect(toasts).toHaveLength(2);
    expect(toasts[1].textContent).toBe('Saved!');
    expect(toasts[1].classList.contains('toast--success')).toBe(true);
  });

  test('removes itself after the duration', () => {
    const toast = showToast('Bye', 'info', 1000);
    jest.advanceTimersByTime(1000);
    jest.advanceTimersByTime(500);
    expect(toast.isConnected).toBe(false);
  });

  test('clicking a toast dismisses it early', () => {
    const toast = showToast('Click me', 'error', 10000);
    toast.click();
    jest.advanceTimersByTime(500);
    expect(toast.isConnected).toBe(false);
  });
});
