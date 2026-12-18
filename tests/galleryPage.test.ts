import { readFileSync } from 'fs';
import { join } from 'path';
import { initGalleryPage } from '../src/pages/gallery.js';

jest.mock('../src/services/api.js', () => ({
  preloadImage: jest.fn((src: string) =>
    src.includes('missing') ? Promise.reject(new Error('Could not load')) : Promise.resolve()
  ),
}));

const pageHtml = readFileSync(join(__dirname, '..', 'pages', 'gallery.html'), 'utf8');
const mainHtml = pageHtml.slice(pageHtml.indexOf('<main>'), pageHtml.indexOf('</main>') + 7);
async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve();
}

const items = (): HTMLElement[] => Array.from(document.querySelectorAll('.gallery__item'));
const lightbox = (): HTMLElement | null => document.querySelector('.lightbox');
const counter = (): string => lightbox()?.querySelector('.lightbox__counter')?.textContent ?? '';
const title = (): string => lightbox()?.querySelector('.lightbox__title')?.textContent ?? '';
const press = (key: string): boolean =>
  document.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));

describe('gallery lightbox', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = mainHtml;
    document.body.className = '';
    initGalleryPage();
  });

  afterEach(() => {
    press('Escape');
    jest.runAllTimers();
    jest.useRealTimers();
  });

  test('clicking a photo opens it in the lightbox with a counter', async () => {
    expect(lightbox()).toBeNull();

    items()[2].querySelector('img')!.click();
    await flush();

    expect(lightbox()).not.toBeNull();
    expect(counter()).toBe('3 / 8');
    expect(title()).toBe('Café atmosphere');
    expect(lightbox()?.querySelector<HTMLImageElement>('.lightbox__img')?.src).toContain(
      'photo2.jpeg'
    );
    expect(document.body.classList).toContain('no-scroll');
    expect(document.activeElement?.className).toBe('lightbox__close');
  });

  test('the buttons are inserted around the photo in the right order', () => {
    items()[0].click();
    const children = Array.from(lightbox()!.children).map((child) => child.className);
    expect(children).toEqual([
      'lightbox__close',
      'lightbox__nav lightbox__nav--prev',
      'lightbox__figure',
      'lightbox__nav lightbox__nav--next',
    ]);
  });

  test('arrow keys and buttons move to the next and previous photo, wrapping around', () => {
    items()[0].click();
    press('ArrowRight');
    expect(counter()).toBe('2 / 8');

    press('ArrowLeft');
    press('ArrowLeft');
    expect(counter()).toBe('8 / 8');
    expect(title()).toBe('Crème Brûlée');

    lightbox()!.querySelector<HTMLElement>('.lightbox__nav--next')!.click();
    expect(counter()).toBe('1 / 8');
    expect(lightbox()).not.toBeNull();
  });

  test('clicking the photo does not close, clicking the dark background does', () => {
    items()[1].click();
    lightbox()!.querySelector<HTMLElement>('.lightbox__img')!.click();
    expect(lightbox()?.classList).not.toContain('is-closing');

    lightbox()!.click();
    expect(lightbox()?.classList).toContain('is-closing');
    jest.runAllTimers();
    expect(lightbox()).toBeNull();
    expect(document.body.classList).not.toContain('no-scroll');
  });

  test('Escape closes it, gives focus back to the photo and stops listening for keys', () => {
    items()[4].click();
    press('Escape');
    jest.runAllTimers();

    expect(lightbox()).toBeNull();
    expect(document.activeElement).toBe(items()[4]);
    expect(press('ArrowRight')).toBe(true);
  });

  test('can be opened again after closing', () => {
    items()[0].click();
    press('Escape');
    jest.runAllTimers();

    items()[5].click();
    expect(lightbox()).not.toBeNull();
    expect(counter()).toBe('6 / 8');
  });

  test('shows a message when a photo cannot be loaded', async () => {
    items()[0].querySelector('img')!.setAttribute('src', 'missing.jpg');
    items()[0].click();
    await flush();

    expect(title()).toBe('Avocado Toast (could not load)');
    expect(lightbox()?.classList).not.toContain('is-loading');
  });
});
