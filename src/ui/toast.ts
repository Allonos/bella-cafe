import type { ToastType } from '../types.js';
import { createElement } from '../utils/dom.js';

const DEFAULT_DURATION = 3000;

function getRegion(): HTMLElement {
  const existing = document.querySelector<HTMLElement>('.toast-region');
  if (existing) return existing;

  const region = createElement('div', {
    className: 'toast-region',
    attrs: { role: 'status', 'aria-live': 'polite' },
  });
  document.body.append(region);
  return region;
}

export function showToast(
  message: string,
  type: ToastType = 'info',
  duration = DEFAULT_DURATION
): HTMLElement {
  const toast = createElement('div', { className: `toast toast--${type}`, text: message });
  getRegion().append(toast);

  requestAnimationFrame(() => toast.classList.add('is-visible'));

  const dismiss = (): void => {
    toast.classList.remove('is-visible');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
    setTimeout(() => toast.remove(), 500);
  };

  const timer = setTimeout(dismiss, duration);
  toast.addEventListener('click', () => {
    clearTimeout(timer);
    dismiss();
  });

  return toast;
}
