import { preloadImage } from '../services/api.js';
import { createElement } from '../utils/dom.js';

function animationTime(element: Element): number {
  const { animationDuration } = getComputedStyle(element);
  return (parseFloat(animationDuration) || 0) * 1000;
}

export class Lightbox {
  readonly #grid: HTMLElement;
  readonly #root: HTMLElement;
  readonly #image: HTMLImageElement;
  readonly #title: HTMLElement;
  readonly #counter: HTMLElement;
  readonly #closeButton: HTMLButtonElement;
  #current: HTMLElement | null = null;
  #closeTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(grid: HTMLElement) {
    this.#grid = grid;

    this.#image = createElement('img', { className: 'lightbox__img', attrs: { alt: '' } });
    this.#title = createElement('span', { className: 'lightbox__title' });
    this.#counter = createElement('span', {
      className: 'lightbox__counter',
      attrs: { 'aria-live': 'polite' },
    });

    const caption = createElement('figcaption', { className: 'lightbox__caption' }, this.#title);
    caption.insertAdjacentElement('beforeend', this.#counter);

    const figure = createElement('figure', { className: 'lightbox__figure' });
    figure.append(this.#image, caption);

    this.#root = createElement(
      'div',
      {
        className: 'lightbox',
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Photo viewer' },
      },
      figure
    );

    const previousButton = this.#createButton(
      'lightbox__nav lightbox__nav--prev',
      '‹',
      'Previous photo'
    );
    const nextButton = this.#createButton('lightbox__nav lightbox__nav--next', '›', 'Next photo');
    this.#closeButton = this.#createButton('lightbox__close', '×', 'Close photo viewer');

    figure.before(previousButton);
    figure.after(nextButton);
    this.#root.prepend(this.#closeButton);

    this.#root.addEventListener('click', () => this.close());
    figure.addEventListener('click', (event) => event.stopPropagation());
    previousButton.addEventListener('click', (event) => {
      event.stopPropagation();
      this.previous();
    });
    nextButton.addEventListener('click', (event) => {
      event.stopPropagation();
      this.next();
    });
    this.#closeButton.addEventListener('click', (event) => {
      event.stopPropagation();
      this.close();
    });
  }

  get isOpen(): boolean {
    return this.#root.isConnected && !this.#root.classList.contains('is-closing');
  }

  get current(): HTMLElement | null {
    return this.#current;
  }

  open(item: HTMLElement): void {
    this.#current = item;

    if (!this.isOpen) {
      clearTimeout(this.#closeTimer);
      this.#root.classList.remove('is-closing');
      document.body.append(this.#root);
      document.body.classList.add('no-scroll');
      document.addEventListener('keydown', this.#onKeydown);
    }

    void this.#show();
    this.#closeButton.focus();
  }

  close(): void {
    if (!this.isOpen) return;

    document.removeEventListener('keydown', this.#onKeydown);
    document.body.classList.remove('no-scroll');
    this.#root.classList.add('is-closing');
    this.#closeTimer = setTimeout(() => this.#root.remove(), animationTime(this.#root));
    this.#current?.focus();
  }

  next(): void {
    const next = this.#current?.nextElementSibling ?? this.#grid.firstElementChild;
    if (next instanceof HTMLElement) {
      this.#current = next;
      void this.#show();
    }
  }

  previous(): void {
    const previous = this.#current?.previousElementSibling ?? this.#grid.lastElementChild;
    if (previous instanceof HTMLElement) {
      this.#current = previous;
      void this.#show();
    }
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowRight':
        this.next();
        break;
      case 'ArrowLeft':
        this.previous();
        break;
      case 'Escape':
        this.close();
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  #createButton(className: string, text: string, label: string): HTMLButtonElement {
    return createElement('button', {
      className,
      text,
      attrs: { type: 'button', 'aria-label': label },
    });
  }

  async #show(): Promise<void> {
    const item = this.#current;
    const thumbnail = item?.querySelector('img');
    if (!item || !thumbnail) return;

    const items = Array.from(this.#grid.children);
    this.#counter.textContent = `${items.indexOf(item) + 1} / ${items.length}`;
    this.#title.textContent = thumbnail.alt;
    this.#root.classList.add('is-loading');

    try {
      await preloadImage(thumbnail.src);
      if (item !== this.#current) return;
      this.#image.src = thumbnail.src;
      this.#image.alt = thumbnail.alt;
    } catch {
      if (item !== this.#current) return;
      this.#image.removeAttribute('src');
      this.#title.textContent = `${thumbnail.alt} (could not load)`;
    } finally {
      if (item === this.#current) this.#root.classList.remove('is-loading');
    }
  }
}
