import { Cart } from '../models/Cart.js';
import { Category, type CategoryFilter } from '../types.js';
import { isNumberArray, isStringRecord } from '../utils/guards.js';
import { Store } from './storage.js';

const CATEGORY_FILTERS: readonly string[] = ['all', ...Object.values(Category)];

function parseCategoryFilter(raw: unknown): CategoryFilter {
  return typeof raw === 'string' && CATEGORY_FILTERS.includes(raw)
    ? (raw as CategoryFilter)
    : 'all';
}

export const cartStore = new Store('bella-cafe:cart', Cart.fromJSON);

export const favouritesStore = new Store('bella-cafe:favourites', (raw) =>
  isNumberArray(raw) ? raw : []
);

export const menuTabStore = new Store('bella-cafe:menu-tab', parseCategoryFilter, sessionStorage);

export const visitsStore = new Store('bella-cafe:visits', (raw) =>
  typeof raw === 'number' && Number.isInteger(raw) && raw > 0 ? raw : 0
);

export const visitCountedStore = new Store(
  'bella-cafe:visit-counted',
  (raw) => raw === true,
  sessionStorage
);

export const contactDraftStore = new Store(
  'bella-cafe:contact-draft',
  (raw): Record<string, string> => (isStringRecord(raw) ? raw : {}),
  sessionStorage
);
