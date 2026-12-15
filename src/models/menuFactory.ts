import { Category, type MenuItemData } from '../types.js';
import { Dessert } from './Dessert.js';
import { Drink } from './Drink.js';
import { Food } from './Food.js';
import type { MenuItem } from './MenuItem.js';

const CATEGORIES: readonly string[] = Object.values(Category);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOptionalBoolean(value: unknown): boolean {
  return value === undefined || typeof value === 'boolean';
}

export function isMenuItemData(value: unknown): value is MenuItemData {
  if (!isRecord(value)) return false;

  const { id, name, category, price, description, image } = value;
  return (
    typeof id === 'number' &&
    typeof name === 'string' &&
    typeof category === 'string' &&
    CATEGORIES.includes(category) &&
    typeof price === 'number' &&
    typeof description === 'string' &&
    typeof image === 'string' &&
    isOptionalBoolean(value.vegetarian) &&
    isOptionalBoolean(value.hot) &&
    isOptionalBoolean(value.glutenFree)
  );
}

export function createMenuItem(data: MenuItemData): MenuItem {
  switch (data.category) {
    case Category.Breakfast:
    case Category.Lunch:
      return new Food(data);
    case Category.Drinks:
      return new Drink(data);
    case Category.Desserts:
      return new Dessert(data);
    default: {
      const unknownCategory: never = data.category;
      throw new Error(`Unknown category: ${String(unknownCategory)}`);
    }
  }
}

export function parseMenu(raw: unknown): MenuItem[] {
  if (!Array.isArray(raw)) {
    throw new TypeError('Menu data must be an array');
  }

  const valid = raw.filter(isMenuItemData);
  const unique = valid.filter(
    (item, index) => valid.findIndex((other) => other.id === item.id) === index
  );
  return unique.map(createMenuItem);
}
