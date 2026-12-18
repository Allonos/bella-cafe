import type { CartLine, Price } from '../types.js';
import { roundPrice } from '../utils/format.js';
import type { MenuItem } from './MenuItem.js';

export class Cart {
  static readonly MAX_QUANTITY = 20;

  #lines: CartLine[];

  constructor(lines: readonly CartLine[] = []) {
    this.#lines = lines.map(([id, quantity]): CartLine => [id, quantity]);
  }

  get lines(): CartLine[] {
    return this.#lines.map(([id, quantity]): CartLine => [id, quantity]);
  }

  get count(): number {
    return this.#lines.reduce((sum, [, quantity]) => sum + quantity, 0);
  }

  get isEmpty(): boolean {
    return this.#lines.length === 0;
  }

  quantityOf(itemId: number): number {
    const line = this.#lines.find(([id]) => id === itemId);
    return line ? line[1] : 0;
  }

  add(itemId: number, quantity = 1): void {
    this.setQuantity(itemId, this.quantityOf(itemId) + quantity);
  }

  setQuantity(itemId: number, quantity: number): void {
    const index = this.#lines.findIndex(([id]) => id === itemId);
    const clamped = Math.min(Math.max(Math.trunc(quantity), 0), Cart.MAX_QUANTITY);

    if (clamped === 0) {
      if (index !== -1) this.#lines.splice(index, 1);
      return;
    }

    if (index === -1) {
      this.#lines.push([itemId, clamped]);
    } else {
      this.#lines[index] = [itemId, clamped];
    }
  }

  remove(itemId: number): void {
    this.setQuantity(itemId, 0);
  }

  clear(): void {
    this.#lines = [];
  }

  total(items: readonly MenuItem[]): Price {
    const sum = this.#lines.reduce((acc, [id, quantity]) => {
      const item = items.find((menuItem) => menuItem.id === id);
      return item ? acc + item.price * quantity : acc;
    }, 0);
    return roundPrice(sum);
  }

  toJSON(): CartLine[] {
    return this.lines;
  }

  static isCartLine(value: unknown): value is CartLine {
    return (
      Array.isArray(value) &&
      value.length === 2 &&
      Number.isInteger(value[0]) &&
      Number.isInteger(value[1]) &&
      value[1] > 0
    );
  }

  static fromJSON(value: unknown): Cart {
    if (!Array.isArray(value)) return new Cart();
    return new Cart(value.filter(Cart.isCartLine));
  }
}
