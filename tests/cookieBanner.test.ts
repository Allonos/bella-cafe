import { deleteCookie, getCookie, setCookie } from '../src/services/cookies.js';
import { getConsent, hasCookieConsent, initCookieBanner } from '../src/ui/cookieBanner.js';

describe('cookie banner', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = '';
    deleteCookie('cookie-consent');
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('shows the banner when no choice was made yet', () => {
    initCookieBanner(jest.fn());
    expect(document.querySelector('.cookie-banner')).not.toBeNull();
    expect(getConsent()).toBeNull();
  });

  test('does not show the banner when a choice already exists', () => {
    setCookie('cookie-consent', 'declined');
    initCookieBanner(jest.fn());
    expect(document.querySelector('.cookie-banner')).toBeNull();
  });

  test('Accept saves the cookie, calls onAccept and removes the banner', () => {
    const onAccept = jest.fn();
    initCookieBanner(onAccept);

    document.querySelector<HTMLButtonElement>('[data-consent="accepted"]')?.click();
    expect(getCookie('cookie-consent')).toBe('accepted');
    expect(hasCookieConsent()).toBe(true);
    expect(onAccept).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(300);
    expect(document.querySelector('.cookie-banner')).toBeNull();
  });

  test('Decline saves the choice without calling onAccept', () => {
    const onAccept = jest.fn();
    initCookieBanner(onAccept);

    document.querySelector<HTMLButtonElement>('[data-consent="declined"]')?.click();
    expect(getConsent()).toBe('declined');
    expect(hasCookieConsent()).toBe(false);
    expect(onAccept).not.toHaveBeenCalled();
  });
});
