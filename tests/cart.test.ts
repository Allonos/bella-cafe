import { Cart } from '../src/models/Cart.js';
import { parseMenu } from '../src/models/menuFactory.js';
import menuData from '../data/menu.json';

const menu = parseMenu(menuData);

describe('Cart', () => {
  let cart: Cart;

  beforeEach(() => {
    cart = new Cart();
  });

  test('starts empty', () => {
    expect(cart.isEmpty).toBe(true);
    expect(cart.count).toBe(0);
    expect(cart.total(menu)).toBe(0);
  });

  test('add increases quantity of the same item', () => {
    cart.add(9);
    cart.add(9, 2);
    cart.add(1);
    expect(cart.lines).toEqual([
      [9, 3],
      [1, 1],
    ]);
    expect(cart.count).toBe(4);
  });

  test('setQuantity updates, clamps and removes lines', () => {
    cart.add(9);
    cart.setQuantity(9, 5);
    expect(cart.quantityOf(9)).toBe(5);

    cart.setQuantity(9, 999);
    expect(cart.quantityOf(9)).toBe(Cart.MAX_QUANTITY);

    cart.setQuantity(9, 0);
    expect(cart.isEmpty).toBe(true);
  });

  test('remove and clear empty the cart', () => {
    cart.add(1);
    cart.add(2);
    cart.remove(1);
    expect(cart.lines).toEqual([[2, 1]]);
    cart.clear();
    expect(cart.isEmpty).toBe(true);
  });

  test('total multiplies prices by quantities and rounds the result', () => {
    cart.add(9, 2);
    cart.add(13, 1);
    expect(cart.total(menu)).toBe(17.97);
  });

  test('total ignores ids that are not on the menu', () => {
    cart.add(999, 3);
    expect(cart.total(menu)).toBe(0);
  });

  test('lines returns a copy, so the cart cannot be changed from outside', () => {
    cart.add(1);
    const lines = cart.lines;
    lines[0][1] = 50;
    lines.push([2, 1]);
    expect(cart.lines).toEqual([[1, 1]]);
  });

  test('fromJSON restores valid lines and drops invalid ones', () => {
    const restored = Cart.fromJSON([
      [1, 2],
      [2, 0],
      ['x', 1],
      [3, 1, 9],
      [4, 1],
    ]);
    expect(restored.lines).toEqual([
      [1, 2],
      [4, 1],
    ]);
    expect(Cart.fromJSON('not a cart').isEmpty).toBe(true);
  });

  test('toJSON survives a JSON round trip', () => {
    cart.add(5, 2);
    const copy = Cart.fromJSON(JSON.parse(JSON.stringify(cart)));
    expect(copy.lines).toEqual([[5, 2]]);
  });
});
