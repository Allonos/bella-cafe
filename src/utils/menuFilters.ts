import { MenuItem } from '../models/MenuItem.js';
import type { Category, CategoryFilter, MenuQuery, SortOption } from '../types.js';
import { dayOfYear } from './time.js';

export function filterByCategory(items: readonly MenuItem[], category: CategoryFilter): MenuItem[] {
  if (category === 'all') return [...items];
  return items.filter((item) => item.category === category);
}

export function searchItems(items: readonly MenuItem[], search: string): MenuItem[] {
  return items.filter((item) => item.matches(search));
}

export function sortItems(items: readonly MenuItem[], sort: SortOption): MenuItem[] {
  const copy = items.slice();

  switch (sort) {
    case 'featured':
      return copy;
    case 'name-asc':
      return copy.sort(MenuItem.compareByName);
    case 'name-desc':
      return copy.sort((a, b) => MenuItem.compareByName(b, a));
    case 'price-asc':
      return copy.sort(MenuItem.compareByPrice);
    case 'price-desc':
      return copy.sort((a, b) => MenuItem.compareByPrice(b, a));
    default: {
      const unknownSort: never = sort;
      throw new Error(`Unknown sort option: ${String(unknownSort)}`);
    }
  }
}

export function applyMenuQuery(items: readonly MenuItem[], query: MenuQuery): MenuItem[] {
  const { category, search, sort } = query;
  return sortItems(searchItems(filterByCategory(items, category), search), sort);
}

export function countByCategory(items: readonly MenuItem[]): Partial<Record<Category, number>> {
  return items.reduce<Partial<Record<Category, number>>>((counts, item) => {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
    return counts;
  }, {});
}

export function pickDailySpecial(items: readonly MenuItem[], date: Date): MenuItem | undefined {
  if (items.length === 0) return undefined;
  return items[dayOfYear(date) % items.length];
}
