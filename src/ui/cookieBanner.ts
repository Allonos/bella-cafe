import { getCookie, ONE_YEAR_IN_SECONDS, setCookie } from '../services/cookies.js';
import type { CookieConsent } from '../types.js';
import { createElement } from '../utils/dom.js';
import { showToast } from './toast.js';

const CONSENT_COOKIE = 'cookie-consent';

export function getConsent(): CookieConsent | null {
  const value = getCookie(CONSENT_COOKIE);
  return value === 'accepted' || value === 'declined' ? value : null;
}

export function hasCookieConsent(): boolean {
  return getConsent() === 'accepted';
}

export function initCookieBanner(onAccept: () => void): void {
  if (getConsent() !== null) return;

  const acceptButton = createElement('button', {
    className: 'btn btn--primary cookie-banner__button',
    text: 'Accept',
    attrs: { type: 'button', 'data-consent': 'accepted' },
  });
  const declineButton = createElement('button', {
    className: 'btn cookie-banner__button cookie-banner__button--ghost',
    text: 'Decline',
    attrs: { type: 'button', 'data-consent': 'declined' },
  });

  const banner = createElement(
    'section',
    { className: 'cookie-banner', attrs: { 'aria-label': 'Cookie consent' } },
    createElement('p', {
      className: 'cookie-banner__text',
      text: 'We use cookies to remember your theme between visits. Is that okay?',
    }),
    createElement('div', { className: 'cookie-banner__actions' }, declineButton, acceptButton)
  );

  banner.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-consent]');
    if (!button) return;

    const choice = button.dataset.consent === 'accepted' ? 'accepted' : 'declined';
    setCookie(CONSENT_COOKIE, choice, { maxAge: ONE_YEAR_IN_SECONDS });
    banner.classList.add('is-leaving');
    setTimeout(() => banner.remove(), 300);

    if (choice === 'accepted') {
      onAccept();
      showToast('Thanks! Your preferences will be remembered.', 'success');
    } else {
      showToast('No problem, we will not store any preferences.');
    }
  });

  document.body.append(banner);
  acceptButton.focus({ preventScroll: true });
}
