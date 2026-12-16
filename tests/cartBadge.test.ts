import { Cart } from '../src/models/Cart.js';
import { cartStore } from '../src/services/stores.js';
import { initCartBadge, renderCartBadge } from '../src/ui/cartBadge.js';

describe('cart badge', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = `
      <a href="menu.html#cart" aria-label="Cart is empty">
        <span id="cartCount" hidden>0</span>
      </a>
    `;
  });

  const badge = (): HTMLElement => document.getElementById('cartCount') as HTMLElement;

  test('is hidden when the cart is empty', () => {
    renderCartBadge(new Cart());
    expect(badge().hidden).toBe(true);
  });

  test('shows the item count and updates the link label', () => {
    renderCartBadge(
      new Cart([
        [1, 2],
        [5, 1],
      ])
    );
    expect(badge().hidden).toBe(false);
    expect(badge().textContent).toBe('3');
    expect(badge().closest('a')?.getAttribute('aria-label')).toBe('Cart: 3 items');
  });

  test('updates automatically when the saved cart changes', () => {
    initCartBadge();
    expect(badge().hidden).toBe(true);

    const cart = new Cart();
    cart.add(9, 4);
    cartStore.write(cart);
    expect(badge().textContent).toBe('4');
  });

  test('updates when another tab changes the cart', () => {
    initCartBadge();
    window.dispatchEvent(
      new StorageEvent('storage', { key: cartStore.key, newValue: '[[1,1],[2,1]]' })
    );
    expect(badge().textContent).toBe('2');
  });
});
