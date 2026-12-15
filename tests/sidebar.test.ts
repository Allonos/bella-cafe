import { isPageId } from '../src/types.js';
import { initSidebar } from '../src/ui/sidebar.js';

describe('isPageId', () => {
  test('recognises only known pages', () => {
    expect(isPageId('menu')).toBe(true);
    expect(isPageId('shop')).toBe(false);
    expect(isPageId(undefined)).toBe(false);
  });
});

describe('sidebar', () => {
  let burger: HTMLButtonElement;
  let sidebar: HTMLElement;
  let overlay: HTMLElement;
  let closeButton: HTMLButtonElement;

  beforeEach(() => {
    document.body.className = '';
    document.body.innerHTML = `
      <button id="burger" aria-expanded="false"></button>
      <div id="navOverlay"></div>
      <nav id="navSidebar" aria-hidden="true">
        <button id="sidebarClose"></button>
      </nav>
    `;
    initSidebar();
    burger = document.getElementById('burger') as HTMLButtonElement;
    sidebar = document.getElementById('navSidebar') as HTMLElement;
    overlay = document.getElementById('navOverlay') as HTMLElement;
    closeButton = document.getElementById('sidebarClose') as HTMLButtonElement;
  });

  test('burger opens the sidebar and locks page scroll', () => {
    burger.click();
    expect(sidebar.classList.contains('is-open')).toBe(true);
    expect(overlay.classList.contains('is-open')).toBe(true);
    expect(burger.getAttribute('aria-expanded')).toBe('true');
    expect(sidebar.getAttribute('aria-hidden')).toBe('false');
    expect(document.body.classList.contains('no-scroll')).toBe(true);
  });

  test('close button and overlay close the sidebar', () => {
    burger.click();
    closeButton.click();
    expect(sidebar.classList.contains('is-open')).toBe(false);

    burger.click();
    overlay.click();
    expect(sidebar.classList.contains('is-open')).toBe(false);
    expect(document.body.classList.contains('no-scroll')).toBe(false);
  });

  test('Escape closes the sidebar', () => {
    burger.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(sidebar.classList.contains('is-open')).toBe(false);
  });
});
