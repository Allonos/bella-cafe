import {
  deleteCookie,
  getAllCookies,
  getCookie,
  ONE_YEAR_IN_SECONDS,
  setCookie,
} from '../src/services/cookies.js';

describe('cookies', () => {
  afterEach(() => {
    Object.keys(getAllCookies()).forEach((name) => deleteCookie(name));
  });

  test('setCookie and getCookie store and read a value', () => {
    setCookie('theme', 'dark', { maxAge: ONE_YEAR_IN_SECONDS });
    expect(getCookie('theme')).toBe('dark');
    expect(document.cookie).toContain('theme=dark');
  });

  test('getCookie returns null for a cookie that does not exist', () => {
    expect(getCookie('missing')).toBeNull();
  });

  test('names and values are encoded, so special characters survive', () => {
    setCookie('greeting', 'hello world; = café');
    expect(getCookie('greeting')).toBe('hello world; = café');
  });

  test('getAllCookies returns every cookie as an object', () => {
    setCookie('theme', 'light');
    setCookie('consent', 'accepted');
    expect(getAllCookies()).toEqual({ theme: 'light', consent: 'accepted' });
  });

  test('deleteCookie removes the cookie', () => {
    setCookie('theme', 'dark');
    deleteCookie('theme');
    expect(getCookie('theme')).toBeNull();
  });

  test('an expires date in the past also removes the cookie', () => {
    setCookie('promo', 'yes');
    setCookie('promo', '', { expires: new Date(0) });
    expect(getCookie('promo')).toBeNull();
  });

  test('builds the cookie string with path, max-age and samesite', () => {
    const setter = jest.spyOn(document, 'cookie', 'set');
    setCookie('theme', 'dark', { maxAge: 60, sameSite: 'Strict' });
    expect(setter).toHaveBeenCalledWith('theme=dark; path=/; samesite=Strict; max-age=60');

    setCookie('embed', 'yes', { sameSite: 'None' });
    expect(setter).toHaveBeenLastCalledWith('embed=yes; path=/; samesite=None; secure');
    setter.mockRestore();
  });
});
