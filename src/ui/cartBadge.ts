import type { Cart } from '../models/Cart.js';
import { cartStore } from '../services/stores.js';

export function renderCartBadge(cart: Cart): void {
  const badge = document.getElementById('cartCount');
  const link = badge?.closest('a');
  if (!badge || !link) return;

  const { count } = cart;
  badge.textContent = count > 99 ? '99+' : String(count);
  badge.hidden = count === 0;
  link.setAttribute('aria-label', count === 0 ? 'Cart is empty' : `Cart: ${count} items`);
}

export function initCartBadge(): void {
  renderCartBadge(cartStore.read());
  cartStore.subscribe((cart) => {
    renderCartBadge(cart);
    const badge = document.getElementById('cartCount');
    badge?.classList.remove('is-bumped');
    void badge?.offsetWidth;
    badge?.classList.add('is-bumped');
  });
}
