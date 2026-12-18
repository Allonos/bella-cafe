import type { MenuItem } from '../models/MenuItem.js';
import { parseMenu } from '../models/menuFactory.js';
import { parseTeam } from '../models/team.js';
import type { ContactMessage, TeamMember } from '../types.js';

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, url: string) {
    super(`Request to ${url} failed with status ${status}`);
    this.name = 'HttpError';
    this.status = status;
  }
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function loadJSON<T>(url: string, parse: (raw: unknown) => T): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new HttpError(response.status, url);
  }
  const raw: unknown = await response.json();
  return parse(raw);
}

export function loadMenu(url: string): Promise<MenuItem[]> {
  return loadJSON(url, parseMenu);
}

export function loadTeam(url: string): Promise<TeamMember[]> {
  return loadJSON(url, parseTeam);
}

export function preloadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', () => reject(new Error(`Could not load image: ${src}`)));
    image.src = src;
  });
}

export async function sendContactMessage(message: ContactMessage, latency = 1200): Promise<string> {
  await delay(latency);
  const reference = Date.now().toString(36).slice(-5).toUpperCase();
  return `${message.reservation ? 'RES' : 'MSG'}-${reference}`;
}
