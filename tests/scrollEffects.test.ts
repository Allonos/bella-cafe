import { initScrollEffects } from '../src/ui/scrollEffects.js';

function scrollPageTo(y: number): void {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
  window.dispatchEvent(new Event('scroll'));
}

describe('scroll effects', () => {
  beforeEach(() => {
    document.body.innerHTML = '<header class="header"></header>';
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 0;
    });
    scrollPageTo(0);
    initScrollEffects();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const button = (): HTMLElement => document.querySelector('.back-to-top') as HTMLElement;
  const header = (): HTMLElement => document.querySelector('.header') as HTMLElement;

  test('adds a hidden back-to-top button', () => {
    expect(button()).not.toBeNull();
    expect(button().classList.contains('is-visible')).toBe(false);
  });

  test('shows the button and header shadow after scrolling down', () => {
    scrollPageTo(50);
    expect(header().classList.contains('header--scrolled')).toBe(true);
    expect(button().classList.contains('is-visible')).toBe(false);

    scrollPageTo(800);
    expect(button().classList.contains('is-visible')).toBe(true);

    scrollPageTo(0);
    expect(header().classList.contains('header--scrolled')).toBe(false);
    expect(button().classList.contains('is-visible')).toBe(false);
  });

  test('clicking the button scrolls smoothly to the top', () => {
    const scrollSpy = jest.fn();
    window.scrollTo = scrollSpy;
    button().click();
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });
});
