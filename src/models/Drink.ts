import type { MenuItemData } from '../types.js';
import { MenuItem } from './MenuItem.js';

export class Drink extends MenuItem {
  readonly hot: boolean;

  constructor(data: MenuItemData) {
    super(data);
    this.hot = data.hot ?? true;
  }

  get badge(): string {
    return this.hot ? 'Hot' : 'Iced';
  }

  override describe(): string {
    return `${super.describe()} – served ${this.hot ? 'hot' : 'iced'}`;
  }

  override toJSON(): MenuItemData {
    return { ...super.toJSON(), hot: this.hot };
  }
}
