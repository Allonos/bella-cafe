import type { MenuItemData } from '../types.js';
import { MenuItem } from './MenuItem.js';

export class Dessert extends MenuItem {
  readonly glutenFree: boolean;

  constructor(data: MenuItemData) {
    super(data);
    this.glutenFree = data.glutenFree ?? false;
  }

  get badge(): string | null {
    return this.glutenFree ? 'Gluten free' : null;
  }

  override describe(): string {
    return this.glutenFree ? `${super.describe()} – gluten free` : super.describe();
  }

  override toJSON(): MenuItemData {
    return { ...super.toJSON(), glutenFree: this.glutenFree };
  }
}
