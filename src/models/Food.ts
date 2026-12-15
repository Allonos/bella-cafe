import type { MenuItemData } from '../types.js';
import { MenuItem } from './MenuItem.js';

export class Food extends MenuItem {
  readonly vegetarian: boolean;

  constructor(data: MenuItemData) {
    super(data);
    this.vegetarian = data.vegetarian ?? false;
  }

  get badge(): string | null {
    return this.vegetarian ? 'Vegetarian' : null;
  }

  override describe(): string {
    return this.vegetarian ? `${super.describe()} – vegetarian` : super.describe();
  }

  override toJSON(): MenuItemData {
    return { ...super.toJSON(), vegetarian: this.vegetarian };
  }
}
