import { deleteCookie, getCookie, ONE_YEAR_IN_SECONDS, setCookie } from '../services/cookies.js';
import type { Theme } from '../types.js';
import { hasCookieConsent } from './cookieBanner.js';
import { showToast } from './toast.js';

const THEME_COOKIE = 'theme';

function isTheme(value: string | null): value is Theme {
  return value === 'light' || value === 'dark';
}

export function getPreferredTheme(): Theme {
  const saved = getCookie(THEME_COOKIE);
  return isTheme(saved) ? saved : 'light';
}

export function getCurrentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;

  const toggle = document.getElementById('themeToggle');
  if (toggle) {
    const isDark = theme === 'dark';
    toggle.setAttribute('aria-pressed', String(isDark));
    toggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }
}

export function saveTheme(theme: Theme): void {
  if (hasCookieConsent()) {
    setCookie(THEME_COOKIE, theme, { maxAge: ONE_YEAR_IN_SECONDS });
  } else {
    deleteCookie(THEME_COOKIE);
  }
}

export function initThemeToggle(): void {
  applyTheme(getCurrentTheme());

  const toggle = document.getElementById('themeToggle');
  toggle?.addEventListener('click', () => {
    const next: Theme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    saveTheme(next);

    if (!hasCookieConsent()) {
      showToast('Theme changed for this page only. Accept cookies to remember it.');
    }
  });
}
