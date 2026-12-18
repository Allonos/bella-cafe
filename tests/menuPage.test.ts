import { readFileSync } from 'fs';
import { join } from 'path';
import { cartStore, favouritesStore, menuTabStore } from '../src/services/stores.js';
import { initMenuPage } from '../src/pages/menu.js';
import { createPaths } from '../src/services/paths.js';
import menuData from '../data/menu.json';

const pageHtml = readFileSync(join(__dirname, '..', 'pages', 'menu.html'), 'utf8');
const paths = createPaths('http://localhost/');
const mainHtml = pageHtml.slice(pageHtml.indexOf('<main>'), pageHtml.indexOf('</main>') + 7);

function mockFetch(ok = true): void {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok,
    status: ok ? 200 : 500,
    json: () => Promise.resolve(menuData),
  });
}

async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve();
}

const cards = (): HTMLElement[] => Array.from(document.querySelectorAll('.menu-card[data-id]'));
const titles = (): string[] =>
  cards().map((card) => card.querySelector('.menu-card__name')?.textContent ?? '');
const card = (title: string): HTMLElement =>
  cards().find((element) => element.querySelector('.menu-card__name')?.textContent === title)!;
const click = (selector: string, root: ParentNode = document): void =>
  root.querySelector<HTMLElement>(selector)!.click();

describe('menu page', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    localStorage.clear();
    sessionStorage.clear();
    document.body.innerHTML = mainHtml;
    mockFetch();
    initMenuPage(paths);
    await flush();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('loads all 16 dishes from menu.json and shows the counts on the tabs', () => {
    expect(globalThis.fetch).toHaveBeenCalledWith('http://localhost/data/menu.json');
    expect(cards()).toHaveLength(16);
    expect(cards()[0].querySelector('img')?.getAttribute('src')).toBe(
      'http://localhost/assets/food1.jpg'
    );
    expect(document.querySelector('[data-count="all"]')?.textContent).toBe('16');
    expect(document.querySelector('[data-count="drinks"]')?.textContent).toBe('4');
    expect(document.getElementById('menuStatus')?.textContent).toBe('Showing 16 dishes of 16.');
  });

  test('clicking a tab filters the dishes and remembers the tab in sessionStorage', () => {
    click('[data-tab="drinks"]');
    expect(titles()).toEqual(['Cappuccino', 'Caramel Latte', 'Iced Mocha', 'Matcha Latte']);
    expect(document.querySelector('[data-tab="drinks"]')?.classList).toContain('menu__tab--active');
    expect(menuTabStore.read()).toBe('drinks');
  });

  test('search waits until typing stops, then filters', () => {
    const search = document.getElementById('menuSearch') as HTMLInputElement;
    search.value = 'latte';
    search.dispatchEvent(new Event('input'));
    expect(cards()).toHaveLength(16);

    jest.advanceTimersByTime(200);
    expect(titles()).toEqual(['Caramel Latte', 'Matcha Latte']);

    search.value = 'pizza';
    search.dispatchEvent(new Event('input'));
    jest.advanceTimersByTime(200);
    expect(cards()).toHaveLength(0);
    expect(document.getElementById('menuStatus')?.textContent).toBe('No dishes match “pizza”.');
  });

  test('Escape clears the search and / focuses it', () => {
    const search = document.getElementById('menuSearch') as HTMLInputElement;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '/', cancelable: true }));
    expect(document.activeElement).toBe(search);

    search.value = 'tart';
    search.dispatchEvent(new Event('input'));
    jest.advanceTimersByTime(200);
    expect(cards()).toHaveLength(1);

    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(search.value).toBe('');
    expect(cards()).toHaveLength(16);
  });

  test('sorting by price puts the cheapest dish first', () => {
    const sort = document.getElementById('menuSort') as HTMLSelectElement;
    sort.value = 'price-asc';
    sort.dispatchEvent(new Event('change'));
    expect(titles()[0]).toBe('Cappuccino');
    expect(titles()[15]).toBe('Grilled Salmon');
  });

  test('Add to cart saves to localStorage and updates the cart panel', () => {
    click('[data-action="add"]', card('Cappuccino'));
    click('[data-action="add"]', card('Cappuccino'));
    click('[data-action="add"]', card('Tiramisu'));

    expect(cartStore.read().lines).toEqual([
      [9, 2],
      [13, 1],
    ]);
    expect(card('Cappuccino').querySelector('.menu-card__in-cart')?.textContent).toBe('In cart: 2');
    expect(document.querySelectorAll('.cart-item')).toHaveLength(2);
    expect(document.getElementById('cartTotal')?.textContent).toBe('$17.97');
    expect((document.getElementById('cartEmpty') as HTMLElement).hidden).toBe(true);
  });

  test('+, − and × buttons in the cart change quantities', () => {
    click('[data-action="add"]', card('Cappuccino'));
    const row = (): HTMLElement => document.querySelector('.cart-item[data-id="9"]')!;

    click('[data-action="increase"]', row());
    expect(row().querySelector('.cart-item__count')?.textContent).toBe('2');

    click('[data-action="decrease"]', row());
    expect(row().querySelector('.cart-item__count')?.textContent).toBe('1');

    click('[data-action="remove"]', row());
    expect(document.querySelector('.cart-item')).toBeNull();
    expect(cartStore.read().isEmpty).toBe(true);
  });

  test('keyboard focus stays in the cart after +, − and ×', () => {
    click('[data-action="add"]', card('Cappuccino'));
    click('[data-action="add"]', card('Tiramisu'));
    const button = (id: number, action: string): HTMLElement =>
      document.querySelector(`.cart-item[data-id="${id}"] [data-action="${action}"]`)!;

    button(9, 'increase').focus();
    button(9, 'increase').click();
    expect(document.activeElement).toBe(button(9, 'increase'));

    button(9, 'remove').click();
    expect(document.activeElement).toBe(button(13, 'decrease'));

    button(13, 'decrease').click();
    expect(document.activeElement).toBe(document.getElementById('cartTitle'));
  });

  test('Place order waits, then empties the cart', async () => {
    click('[data-action="add"]', card('Berry Tart'));
    const checkout = document.getElementById('cartCheckout') as HTMLButtonElement;

    checkout.click();
    expect(checkout.disabled).toBe(true);
    expect(checkout.textContent).toBe('Placing order…');

    await jest.advanceTimersByTimeAsync(1200);
    expect(cartStore.read().isEmpty).toBe(true);
    expect(checkout.textContent).toBe('Place order');
    const toasts = document.querySelectorAll('.toast');
    expect(toasts[toasts.length - 1].textContent).toMatch(/Order #\d{4} placed/);
  });

  test('heart button and double-click toggle favourites, with a favourites-only filter', () => {
    click('[data-action="favourite"]', card('Iced Mocha'));
    expect(favouritesStore.read()).toEqual([11]);
    expect(card('Iced Mocha').classList).toContain('is-favourite');

    card('Tiramisu')
      .querySelector('.menu-card__img')!
      .dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(favouritesStore.read()).toEqual([11, 13]);

    const onlyFavourites = document.getElementById('favouritesOnly') as HTMLInputElement;
    onlyFavourites.checked = true;
    onlyFavourites.dispatchEvent(new Event('change'));
    expect(titles()).toEqual(['Iced Mocha', 'Tiramisu']);

    click('[data-action="favourite"]', card('Iced Mocha'));
    expect(titles()).toEqual(['Tiramisu']);
  });

  test('shows an error with a retry button when loading fails', async () => {
    document.body.innerHTML = mainHtml;
    mockFetch(false);
    initMenuPage(paths);
    await flush();

    expect(document.querySelector('.menu__error')?.textContent).toContain('status 500');

    mockFetch(true);
    click('.menu__error button');
    await flush();
    expect(cards()).toHaveLength(16);
  });
});
