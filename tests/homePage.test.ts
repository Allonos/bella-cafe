import { readFileSync } from 'fs';
import { join } from 'path';
import { countVisit, initHomePage, visitMessage } from '../src/pages/home.js';
import { createPaths } from '../src/services/paths.js';
import { cartStore, visitsStore } from '../src/services/stores.js';
import menuData from '../data/menu.json';

const paths = createPaths('http://localhost/');
const pageHtml = readFileSync(join(__dirname, '..', 'index.html'), 'utf8');
const mainHtml = pageHtml.slice(pageHtml.indexOf('<main>'), pageHtml.indexOf('</main>') + 7);

function mockFetch(ok = true): void {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok,
    status: ok ? 200 : 404,
    json: () => Promise.resolve(menuData),
  });
}

async function flush(): Promise<void> {
  for (let i = 0; i < 6; i++) await Promise.resolve();
}

describe('home page', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 0, 1, 9, 30) });
    localStorage.clear();
    sessionStorage.clear();
    document.body.innerHTML = mainHtml;
  });

  afterEach(() => jest.useRealTimers());

  test('a visit is counted once per browser session', () => {
    expect(countVisit()).toBe(1);
    expect(countVisit()).toBe(1);

    sessionStorage.clear();
    expect(countVisit()).toBe(2);
    expect(visitsStore.read()).toBe(2);
  });

  test('visitMessage welcomes new and returning visitors', () => {
    expect(visitMessage(1)).toContain('first visit');
    expect(visitMessage(3)).toBe('Welcome back! This is your 3rd visit.');
  });

  test('shows the greeting, the visit count and today’s special', async () => {
    localStorage.setItem('bella-cafe:visits', '4');
    mockFetch();
    initHomePage(paths);

    expect(document.getElementById('greeting')?.textContent).toBe(
      'Good morning! The coffee is fresh.'
    );
    expect(document.getElementById('visitCount')?.textContent).toBe(
      'Welcome back! This is your 5th visit.'
    );

    const container = document.getElementById('todaySpecial')!;
    expect(container.classList).toContain('is-loading');

    await flush();
    expect(container.classList).not.toContain('is-loading');
    expect(container.querySelector('.special__name')?.textContent).toBe('French Toast');
    expect(container.querySelector('.special__label')?.textContent).toBe(
      "Chef's pick for Thursday"
    );
  });

  test('Add to cart on the special puts it in the cart', async () => {
    mockFetch();
    initHomePage(paths);
    await flush();

    document.querySelector<HTMLButtonElement>('.special__card [data-action="add"]')!.click();
    expect(cartStore.read().lines).toEqual([[2, 1]]);
  });

  test('shows a friendly message when the menu cannot be loaded', async () => {
    mockFetch(false);
    initHomePage(paths);
    await flush();

    const container = document.getElementById('todaySpecial')!;
    expect(container.textContent).toContain('not available right now');
    expect(container.getAttribute('aria-busy')).toBe('false');
  });
});
