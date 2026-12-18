import { parseMenu } from '../src/models/menuFactory.js';
import { Category } from '../src/types.js';
import {
  applyMenuQuery,
  countByCategory,
  filterByCategory,
  pickDailySpecial,
  searchItems,
  sortItems,
} from '../src/utils/menuFilters.js';
import menuData from '../data/menu.json';

const menu = parseMenu(menuData);
const titles = (items: { title: string }[]): string[] => items.map((item) => item.title);

describe('menu filters', () => {
  test('filterByCategory returns only that category, or everything for all', () => {
    const drinks = filterByCategory(menu, Category.Drinks);
    expect(drinks).toHaveLength(4);
    expect(drinks.every((item) => item.category === Category.Drinks)).toBe(true);
    expect(filterByCategory(menu, 'all')).toHaveLength(menu.length);
  });

  test('searchItems matches names and descriptions', () => {
    expect(titles(searchItems(menu, 'latte'))).toEqual(['Caramel Latte', 'Matcha Latte']);
    expect(searchItems(menu, 'pizza')).toHaveLength(0);
  });

  test('sortItems sorts by price and name without changing the original', () => {
    const firstBefore = menu[0].title;
    const byPrice = sortItems(menu, 'price-asc');
    expect(byPrice[0].title).toBe('Cappuccino');
    expect(byPrice[byPrice.length - 1].title).toBe('Grilled Salmon');
    expect(sortItems(menu, 'price-desc')[0].title).toBe('Grilled Salmon');
    expect(sortItems(menu, 'name-asc')[0].title).toBe('Avocado Toast');
    expect(sortItems(menu, 'name-desc')[0].title).toBe('Tiramisu');
    expect(menu[0].title).toBe(firstBefore);
  });

  test('applyMenuQuery combines category, search and sort', () => {
    const result = applyMenuQuery(menu, {
      category: Category.Desserts,
      search: 'c',
      sort: 'price-desc',
    });
    expect(titles(result)).toEqual([
      'Chocolate Lava Cake',
      'Tiramisu',
      'Crème Brûlée',
      'Berry Tart',
    ]);
  });

  test('countByCategory counts items per category', () => {
    expect(countByCategory(menu)).toEqual({
      breakfast: 4,
      lunch: 4,
      drinks: 4,
      desserts: 4,
    });
  });

  test('pickDailySpecial picks the same dish all day and a new one tomorrow', () => {
    const morning = pickDailySpecial(menu, new Date(2026, 0, 1, 8));
    const evening = pickDailySpecial(menu, new Date(2026, 0, 1, 21));
    const tomorrow = pickDailySpecial(menu, new Date(2026, 0, 2, 8));

    expect(morning?.title).toBe('French Toast');
    expect(evening).toBe(morning);
    expect(tomorrow?.title).toBe('Breakfast Bowl');
    expect(pickDailySpecial([], new Date())).toBeUndefined();
  });
});
