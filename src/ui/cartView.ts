import type { Cart } from '../models/Cart.js';
import type { MenuItem } from '../models/MenuItem.js';
import { createElement } from '../utils/dom.js';
import { formatPrice } from '../utils/format.js';

export interface CartElements {
  list: HTMLElement;
  empty: HTMLElement;
  total: HTMLElement;
  clear: HTMLButtonElement;
  checkout: HTMLButtonElement;
}

function cartButton(className: string, action: string, text: string, label: string): HTMLElement {
  return createElement('button', {
    className,
    text,
    attrs: { type: 'button', 'data-action': action, 'aria-label': label },
  });
}

function createCartRow(item: MenuItem, quantity: number): HTMLLIElement {
  const name = item.title;

  const info = createElement(
    'div',
    { className: 'cart-item__info' },
    createElement('span', { className: 'cart-item__name', text: name }),
    createElement('span', { className: 'cart-item__unit', text: `${item.formattedPrice} each` })
  );

  const quantityControls = createElement(
    'div',
    { className: 'cart-item__quantity' },
    cartButton('cart-item__button', 'decrease', '−', `Remove one ${name}`),
    createElement('span', { className: 'cart-item__count', text: String(quantity) }),
    cartButton('cart-item__button', 'increase', '+', `Add one more ${name}`)
  );

  const row = createElement(
    'li',
    { className: 'cart-item' },
    info,
    quantityControls,
    createElement('span', {
      className: 'cart-item__total',
      text: formatPrice(item.price * quantity),
    }),
    cartButton('cart-item__remove', 'remove', '×', `Remove ${name} from cart`)
  );
  row.dataset.id = String(item.id);
  return row;
}

export function renderCart(elements: CartElements, cart: Cart, menu: readonly MenuItem[]): void {
  const { list, empty, total, clear, checkout } = elements;

  const rows: HTMLLIElement[] = [];
  for (const [id, quantity] of cart.lines) {
    const item = menu.find((menuItem) => menuItem.id === id);
    if (item) rows.push(createCartRow(item, quantity));
  }
  list.replaceChildren(...rows);

  const isEmpty = rows.length === 0;
  empty.hidden = !isEmpty;
  list.hidden = isEmpty;
  clear.disabled = isEmpty;
  checkout.disabled = isEmpty;
  total.textContent = formatPrice(cart.total(menu));
}
