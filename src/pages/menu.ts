import type { MenuItem } from '../models/MenuItem.js';
import { delay, loadMenu } from '../services/api.js';
import type { SitePaths } from '../services/paths.js';
import { cartStore, favouritesStore, menuTabStore } from '../services/stores.js';
import type { CategoryFilter, MenuQuery, SortOption } from '../types.js';
import { renderCart, type CartElements } from '../ui/cartView.js';
import { createMenuCard, createSkeletonCards } from '../ui/menuCard.js';
import { showToast } from '../ui/toast.js';
import { debounce } from '../utils/debounce.js';
import { createElement } from '../utils/dom.js';
import { pluralize } from '../utils/format.js';
import { applyMenuQuery, countByCategory } from '../utils/menuFilters.js';

interface MenuState extends MenuQuery {
  favouritesOnly: boolean;
}

const SORT_OPTIONS: readonly SortOption[] = [
  'featured',
  'price-asc',
  'price-desc',
  'name-asc',
  'name-desc',
];

function isSortOption(value: string): value is SortOption {
  return SORT_OPTIONS.some((option) => option === value);
}

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

export function initMenuPage(paths: SitePaths): void {
  const grid = document.getElementById('menuGrid');
  const tabList = document.querySelector<HTMLElement>('.menu__tabs');
  const toolbar = document.getElementById('menuToolbar');
  const searchInput = document.getElementById('menuSearch') as HTMLInputElement | null;
  const sortSelect = document.getElementById('menuSort') as HTMLSelectElement | null;
  const favouritesOnly = document.getElementById('favouritesOnly') as HTMLInputElement | null;
  const status = document.getElementById('menuStatus');
  const cartList = document.getElementById('cartList');
  const cartEmpty = document.getElementById('cartEmpty');
  const cartTotal = document.getElementById('cartTotal');
  const cartClear = document.getElementById('cartClear') as HTMLButtonElement | null;
  const cartCheckout = document.getElementById('cartCheckout') as HTMLButtonElement | null;

  if (
    !grid ||
    !tabList ||
    !toolbar ||
    !searchInput ||
    !sortSelect ||
    !favouritesOnly ||
    !status ||
    !cartList ||
    !cartEmpty ||
    !cartTotal ||
    !cartClear ||
    !cartCheckout
  ) {
    return;
  }

  const cartElements: CartElements = {
    list: cartList,
    empty: cartEmpty,
    total: cartTotal,
    clear: cartClear,
    checkout: cartCheckout,
  };

  let menu: MenuItem[] = [];
  const state: MenuState = {
    category: menuTabStore.read(),
    search: '',
    sort: 'featured',
    favouritesOnly: false,
  };

  const findItem = (id: number): MenuItem | undefined => menu.find((item) => item.id === id);

  function renderTabs(): void {
    tabList?.querySelectorAll<HTMLButtonElement>('.menu__tab').forEach((tab) => {
      const isActive = tab.dataset.tab === state.category;
      tab.classList.toggle('menu__tab--active', isActive);
      tab.setAttribute('aria-pressed', String(isActive));
    });
  }

  function renderCounts(): void {
    const counts = countByCategory(menu);
    tabList?.querySelectorAll<HTMLElement>('[data-count]').forEach((badge) => {
      const key = badge.dataset.count;
      const count = key === 'all' ? menu.length : (counts[key as keyof typeof counts] ?? 0);
      badge.textContent = String(count);
    });
  }

  function renderGrid(): void {
    const favourites = favouritesStore.read();
    const cart = cartStore.read();

    let items = applyMenuQuery(menu, state);
    if (state.favouritesOnly) {
      items = items.filter((item) => favourites.includes(item.id));
    }

    grid?.replaceChildren(
      ...items.map((item) =>
        createMenuCard(item, {
          imageSrc: paths.asset(item.image),
          isFavourite: favourites.includes(item.id),
          inCart: cart.quantityOf(item.id),
        })
      )
    );

    if (!status) return;
    if (items.length === 0) {
      const reason = state.search ? `match “${state.search}”` : 'match these filters';
      status.textContent = `No dishes ${reason}.`;
    } else {
      status.textContent = `Showing ${pluralize(items.length, 'dish', 'dishes')} of ${menu.length}.`;
    }
  }

  function render(): void {
    renderTabs();
    renderGrid();
  }

  function updateCards(): void {
    const favourites = favouritesStore.read();
    const cart = cartStore.read();

    grid?.querySelectorAll<HTMLElement>('.menu-card[data-id]').forEach((card) => {
      const id = Number(card.dataset.id);
      const quantity = cart.quantityOf(id);
      const isFavourite = favourites.includes(id);
      const title = card.querySelector('.menu-card__name')?.textContent ?? 'this dish';

      card.classList.toggle('is-favourite', isFavourite);
      const favourite = card.querySelector('.menu-card__favourite');
      favourite?.setAttribute('aria-pressed', String(isFavourite));
      favourite?.setAttribute(
        'aria-label',
        `${isFavourite ? 'Remove' : 'Add'} ${title} ${isFavourite ? 'from' : 'to'} favourites`
      );

      const inCart = card.querySelector('.menu-card__in-cart');
      if (inCart) inCart.textContent = quantity > 0 ? `In cart: ${quantity}` : '';
    });
  }

  function renderCartPanel(): void {
    renderCart(cartElements, cartStore.read(), menu);
  }

  function showError(message: string): void {
    const retry = createElement('button', {
      className: 'btn btn--secondary',
      text: 'Try again',
      attrs: { type: 'button' },
    });
    retry.addEventListener('click', () => void load());

    grid?.replaceChildren(
      createElement(
        'div',
        { className: 'menu__error', attrs: { role: 'alert' } },
        createElement('p', { text: `Sorry, the menu could not be loaded. ${message}` }),
        retry
      )
    );
    if (status) status.textContent = '';
  }

  async function load(): Promise<void> {
    grid?.replaceChildren(...createSkeletonCards(4));
    if (status) status.textContent = 'Loading the menu…';

    try {
      menu = await loadMenu(paths.data('menu.json'));
      renderCounts();
      render();
      renderCartPanel();
    } catch (error) {
      showError(error instanceof Error ? error.message : String(error));
    }
  }

  function addToCart(item: MenuItem): void {
    const cart = cartStore.read();
    cart.add(item.id);
    cartStore.write(cart);
    showToast(`${item.title} added to your order.`, 'success');
  }

  function toggleFavourite(item: MenuItem): void {
    const favourites = favouritesStore.read();
    const isFavourite = favourites.includes(item.id);
    const next = isFavourite ? favourites.filter((id) => id !== item.id) : [...favourites, item.id];

    favouritesStore.write(next);
    showToast(
      isFavourite ? `${item.title} removed from favourites.` : `${item.title} saved to favourites.`
    );
  }

  tabList.addEventListener('click', (event) => {
    const tab = (event.target as HTMLElement).closest<HTMLButtonElement>('.menu__tab');
    const category = tab?.dataset.tab as CategoryFilter | undefined;
    if (!category || category === state.category) return;

    state.category = category;
    menuTabStore.write(category);
    render();
  });

  const applySearch = debounce((value: string) => {
    state.search = value.trim();
    renderGrid();
  }, 200);

  searchInput.addEventListener('input', () => applySearch(searchInput.value));

  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      searchInput.value = '';
      state.search = '';
      renderGrid();
      searchInput.blur();
    }
  });

  sortSelect.addEventListener('change', () => {
    if (isSortOption(sortSelect.value)) {
      state.sort = sortSelect.value;
      renderGrid();
    }
  });

  favouritesOnly.addEventListener('change', () => {
    state.favouritesOnly = favouritesOnly.checked;
    renderGrid();
  });

  toolbar.addEventListener('submit', (event) => event.preventDefault());

  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && !isTypingTarget(event.target)) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  grid.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
    const card = button?.closest<HTMLElement>('.menu-card');
    const item = findItem(Number(card?.dataset.id));
    if (!button || !item) return;

    switch (button.dataset.action) {
      case 'add':
        addToCart(item);
        break;
      case 'favourite':
        toggleFavourite(item);
        break;
    }
  });

  grid.addEventListener('dblclick', (event) => {
    const image = (event.target as HTMLElement).closest('.menu-card__img');
    const card = image?.closest<HTMLElement>('.menu-card');
    const item = findItem(Number(card?.dataset.id));
    if (item) toggleFavourite(item);
  });

  const restoreCartFocus = (id: number, action: string): void => {
    const sameButton = cartList.querySelector<HTMLElement>(
      `.cart-item[data-id="${id}"] [data-action="${action}"]`
    );
    const firstButton = cartList.querySelector<HTMLElement>('[data-action]');
    (sameButton ?? firstButton ?? document.getElementById('cartTitle'))?.focus();
  };

  cartList.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
    const row = button?.closest<HTMLElement>('.cart-item');
    if (!button || !row) return;

    const id = Number(row.dataset.id);
    const cart = cartStore.read();

    switch (button.dataset.action) {
      case 'increase':
        cart.add(id);
        break;
      case 'decrease':
        cart.setQuantity(id, cart.quantityOf(id) - 1);
        break;
      case 'remove':
        cart.remove(id);
        break;
    }
    cartStore.write(cart);
    restoreCartFocus(id, button.dataset.action ?? '');
  });

  cartClear.addEventListener('click', () => {
    cartStore.clear();
    showToast('Your order was cleared.');
  });

  cartCheckout.addEventListener('click', async () => {
    const total = cartTotal.textContent;
    cartCheckout.disabled = true;
    cartCheckout.textContent = 'Placing order…';

    try {
      await delay(1200);
      cartStore.clear();
      const orderNumber = Math.floor(1000 + Math.random() * 9000);
      showToast(`Order #${orderNumber} placed (${total}). Thank you!`, 'success', 5000);
    } finally {
      cartCheckout.textContent = 'Place order';
      renderCartPanel();
    }
  });

  cartStore.subscribe(() => {
    renderCartPanel();
    updateCards();
  });

  favouritesStore.subscribe(() => {
    if (state.favouritesOnly) {
      renderGrid();
    } else {
      updateCards();
    }
  });

  void load();
}
