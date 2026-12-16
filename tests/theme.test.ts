import { deleteCookie, getCookie, setCookie } from '../src/services/cookies.js';
import {
  applyTheme,
  getCurrentTheme,
  getPreferredTheme,
  initThemeToggle,
} from '../src/ui/theme.js';

describe('theme', () => {
  beforeEach(() => {
    deleteCookie('theme');
    deleteCookie('cookie-consent');
    delete document.documentElement.dataset.theme;
    document.body.innerHTML = '<button id="themeToggle" aria-pressed="false"></button>';
  });

  test('uses the saved cookie, or light when nothing is saved', () => {
    expect(getPreferredTheme()).toBe('light');

    setCookie('theme', 'dark');
    expect(getPreferredTheme()).toBe('dark');
  });

  test('ignores an invalid cookie value', () => {
    setCookie('theme', 'purple');
    expect(getPreferredTheme()).toBe('light');
  });

  test('applyTheme sets data-theme on <html> and updates the button', () => {
    applyTheme('dark');
    const toggle = document.getElementById('themeToggle');

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(getCurrentTheme()).toBe('dark');
    expect(toggle?.getAttribute('aria-pressed')).toBe('true');
    expect(toggle?.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  test('toggle switches the theme and saves it only after cookie consent', () => {
    initThemeToggle();
    const toggle = document.getElementById('themeToggle') as HTMLButtonElement;

    toggle.click();
    expect(getCurrentTheme()).toBe('dark');
    expect(getCookie('theme')).toBeNull();

    setCookie('cookie-consent', 'accepted');
    toggle.click();
    expect(getCurrentTheme()).toBe('light');
    expect(getCookie('theme')).toBe('light');
  });
});
