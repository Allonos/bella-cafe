export type SameSite = 'Strict' | 'Lax' | 'None';

export interface CookieOptions {
  maxAge?: number;
  expires?: Date;
  path?: string;
  sameSite?: SameSite;
  secure?: boolean;
}

export const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export function setCookie(name: string, value: string, options: CookieOptions = {}): void {
  const {
    maxAge,
    expires,
    path = '/',
    sameSite = 'Lax',
    secure = location.protocol === 'https:',
  } = options;

  const parts = [
    `${encodeURIComponent(name)}=${encodeURIComponent(value)}`,
    `path=${path}`,
    `samesite=${sameSite}`,
  ];
  if (maxAge !== undefined) parts.push(`max-age=${maxAge}`);
  if (expires) parts.push(`expires=${expires.toUTCString()}`);
  if (secure || sameSite === 'None') parts.push('secure');

  document.cookie = parts.join('; ');
}

export function getAllCookies(): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (document.cookie === '') return cookies;

  for (const pair of document.cookie.split('; ')) {
    const separator = pair.indexOf('=');
    const name = decodeURIComponent(pair.slice(0, separator));
    cookies[name] = decodeURIComponent(pair.slice(separator + 1));
  }
  return cookies;
}

export function getCookie(name: string): string | null {
  return getAllCookies()[name] ?? null;
}

export function deleteCookie(name: string, path = '/'): void {
  setCookie(name, '', { path, maxAge: 0 });
}
