import type { Category, MenuItemData, Price } from '../types.js';
import { formatPrice } from '../utils/format.js';

export abstract class MenuItem {
  static #instances = 0;

  readonly #id: number;
  #price: Price;
  protected readonly name: string;
  protected readonly description: string;
  readonly category: Category;
  readonly image: string;

  constructor(data: MenuItemData) {
    this.#id = data.id;
    this.#price = 0;
    this.name = data.name;
    this.description = data.description;
    this.category = data.category;
    this.image = data.image;
    this.price = data.price;
    MenuItem.#instances++;
  }

  get id(): number {
    return this.#id;
  }

  get title(): string {
    return this.name;
  }

  get summary(): string {
    return this.description;
  }

  get price(): Price {
    return this.#price;
  }

  set price(value: Price) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`Invalid price for ${this.name}: ${value}`);
    }
    this.#price = value;
  }

  get formattedPrice(): string {
    return formatPrice(this.#price);
  }

  abstract get badge(): string | null;

  describe(): string {
    return `${this.name} (${this.formattedPrice})`;
  }

  matches(query: string): boolean {
    const text = query.trim().toLowerCase();
    if (text === '') return true;
    return [this.name, this.description].some((field) => field.toLowerCase().includes(text));
  }

  toJSON(): MenuItemData {
    return {
      id: this.#id,
      name: this.name,
      category: this.category,
      price: this.#price,
      description: this.description,
      image: this.image,
    };
  }

  static get instances(): number {
    return MenuItem.#instances;
  }

  static compareByPrice(a: MenuItem, b: MenuItem): number {
    return a.price - b.price;
  }

  static compareByName(a: MenuItem, b: MenuItem): number {
    return a.title.localeCompare(b.title);
  }
}
