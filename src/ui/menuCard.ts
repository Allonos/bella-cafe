import type { MenuItem } from '../models/MenuItem.js';
import { createElement } from '../utils/dom.js';

export interface MenuCardOptions {
  imageSrc: string;
  isFavourite: boolean;
  inCart: number;
}

export function createMenuCard(item: MenuItem, options: MenuCardOptions): HTMLElement {
  const { imageSrc, isFavourite, inCart } = options;
  const image = createElement('img', {
    className: 'menu-card__img img-aspect-4-3',
    attrs: { src: imageSrc, alt: item.title, loading: 'lazy' },
  });

  const favourite = createElement('button', {
    className: 'menu-card__favourite',
    text: '♥',
    attrs: {
      type: 'button',
      'data-action': 'favourite',
      'aria-pressed': String(isFavourite),
      'aria-label': `${isFavourite ? 'Remove' : 'Add'} ${item.title} ${isFavourite ? 'from' : 'to'} favourites`,
    },
  });

  const media = createElement(
    'div',
    { className: 'menu-card__media img-zoom-wrap' },
    image,
    favourite
  );
  if (item.badge) {
    media.append(createElement('span', { className: 'menu-card__badge', text: item.badge }));
  }

  const top = createElement(
    'div',
    { className: 'menu-card__top' },
    createElement('h3', { className: 'menu-card__name', text: item.title }),
    createElement('span', { className: 'menu-card__price', text: item.formattedPrice })
  );

  const addButton = createElement('button', {
    className: 'btn btn--primary menu-card__add',
    text: 'Add to cart',
    attrs: { type: 'button', 'data-action': 'add' },
  });

  const inCartLabel = createElement('span', {
    className: 'menu-card__in-cart',
    text: inCart > 0 ? `In cart: ${inCart}` : '',
  });

  const body = createElement(
    'div',
    { className: 'menu-card__body' },
    top,
    createElement('p', { className: 'menu-card__desc', text: item.summary }),
    createElement('div', { className: 'menu-card__footer' }, addButton, inCartLabel)
  );

  const card = createElement('article', { className: 'menu-card' }, media, body);
  card.dataset.id = String(item.id);
  card.dataset.category = item.category;
  card.classList.toggle('is-favourite', isFavourite);
  return card;
}

export function createSkeletonCards(count: number): HTMLElement[] {
  return Array.from({ length: count }, () =>
    createElement(
      'div',
      { className: 'menu-card menu-card--skeleton', attrs: { 'aria-hidden': 'true' } },
      createElement('div', { className: 'skeleton skeleton--image' }),
      createElement(
        'div',
        { className: 'menu-card__body' },
        createElement('div', { className: 'skeleton skeleton--line' }),
        createElement('div', { className: 'skeleton skeleton--line skeleton--short' })
      )
    )
  );
}
