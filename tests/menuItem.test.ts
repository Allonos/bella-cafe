import { Dessert } from '../src/models/Dessert.js';
import { Drink } from '../src/models/Drink.js';
import { Food } from '../src/models/Food.js';
import { MenuItem } from '../src/models/MenuItem.js';
import { createMenuItem, isMenuItemData, parseMenu } from '../src/models/menuFactory.js';
import { Category, type MenuItemData } from '../src/types.js';

const latte: MenuItemData = {
  id: 10,
  name: 'Caramel Latte',
  category: Category.Drinks,
  price: 5.99,
  description: 'Espresso, steamed milk and caramel syrup.',
  image: 'drinks2.jpeg',
  hot: true,
};

const salad: MenuItemData = {
  id: 6,
  name: 'Mediterranean Salad',
  category: Category.Lunch,
  price: 13.99,
  description: 'Mixed greens, feta and olives.',
  image: 'lunch2.jpeg',
  vegetarian: true,
};

const brulee: MenuItemData = {
  id: 15,
  name: 'Crème Brûlée',
  category: Category.Desserts,
  price: 7.49,
  description: 'Vanilla custard with caramelized sugar.',
  image: 'desserts3.jpeg',
  glutenFree: true,
};

describe('MenuItem classes', () => {
  test('createMenuItem picks the subclass from the category', () => {
    const drink = createMenuItem(latte);
    const food = createMenuItem(salad);
    const dessert = createMenuItem(brulee);

    expect(drink).toBeInstanceOf(Drink);
    expect(food).toBeInstanceOf(Food);
    expect(dessert).toBeInstanceOf(Dessert);
    expect(drink instanceof MenuItem).toBe(true);
  });

  test('each subclass describes itself differently', () => {
    expect(createMenuItem(latte).describe()).toBe('Caramel Latte ($5.99) – served hot');
    expect(createMenuItem(salad).describe()).toBe('Mediterranean Salad ($13.99) – vegetarian');
    expect(createMenuItem(brulee).describe()).toBe('Crème Brûlée ($7.49) – gluten free');
  });

  test('badges come from the subclass', () => {
    expect(createMenuItem({ ...latte, hot: false }).badge).toBe('Iced');
    expect(createMenuItem({ ...salad, vegetarian: false }).badge).toBeNull();
    expect(createMenuItem(brulee).badge).toBe('Gluten free');
  });

  test('price setter rejects invalid values', () => {
    const item = createMenuItem(latte);
    item.price = 6.5;
    expect(item.formattedPrice).toBe('$6.50');
    expect(() => {
      item.price = -1;
    }).toThrow(RangeError);
    expect(() => createMenuItem({ ...latte, price: Number.NaN })).toThrow(RangeError);
  });

  test('matches searches name and description, ignoring case', () => {
    const item = createMenuItem(latte);
    expect(item.matches('CARAMEL')).toBe(true);
    expect(item.matches('steamed')).toBe(true);
    expect(item.matches('  ')).toBe(true);
    expect(item.matches('burger')).toBe(false);
  });

  test('toJSON returns plain data including subclass fields', () => {
    expect(createMenuItem(salad).toJSON()).toEqual(salad);
  });

  test('static counter tracks created instances', () => {
    const before = MenuItem.instances;
    createMenuItem(latte);
    createMenuItem(salad);
    expect(MenuItem.instances).toBe(before + 2);
  });
});

describe('menu parsing', () => {
  test('isMenuItemData validates unknown values', () => {
    expect(isMenuItemData(latte)).toBe(true);
    expect(isMenuItemData({ ...latte, category: 'pizza' })).toBe(false);
    expect(isMenuItemData({ ...latte, price: '5.99' })).toBe(false);
    expect(isMenuItemData({ ...latte, hot: 'yes' })).toBe(false);
    expect(isMenuItemData(null)).toBe(false);
    expect(isMenuItemData([latte])).toBe(false);
  });

  test('parseMenu skips invalid entries and duplicate ids', () => {
    const items = parseMenu([latte, { broken: true }, salad, { ...latte, name: 'Copy' }]);
    expect(items.map((item) => item.title)).toEqual(['Caramel Latte', 'Mediterranean Salad']);
  });

  test('parseMenu rejects data that is not an array', () => {
    expect(() => parseMenu({ items: [] })).toThrow(TypeError);
  });
});
