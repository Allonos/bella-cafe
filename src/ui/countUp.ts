export interface StatValue {
  value: number;
  suffix: string;
}

export function parseStat(text: string): StatValue | null {
  const match = text.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  return { value: Number(match[1]), suffix: match[2] };
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function animateCount(element: HTMLElement, duration = 1500): void {
  const stat = parseStat(element.textContent ?? '');
  if (!stat || prefersReducedMotion()) return;

  const { value, suffix } = stat;
  let start: number | null = null;

  const step = (now: number): void => {
    start ??= now;
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    element.textContent = `${Math.round(value * eased)}${suffix}`;

    if (progress < 1) requestAnimationFrame(step);
  };

  element.textContent = `0${suffix}`;
  requestAnimationFrame(step);
}

export function isInViewport(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
}

export function onFirstVisible(element: Element, callback: () => void): void {
  const check = (): void => {
    if (!isInViewport(element)) return;
    window.removeEventListener('scroll', check);
    callback();
  };

  window.addEventListener('scroll', check, { passive: true });
  check();
}
