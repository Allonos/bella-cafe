import type { MenuItem } from '../models/MenuItem.js';
import { createElement } from '../utils/dom.js';

export function createSpecialCard(item: MenuItem, imageSrc: string, weekday: string): HTMLElement {
  const media = createElement(
    'div',
    { className: 'special__media img-zoom-wrap' },
    createElement('img', {
      className: 'special__img',
      attrs: { src: imageSrc, alt: item.title },
    })
  );

  const footer = createElement(
    'div',
    { className: 'special__footer' },
    createElement('span', { className: 'special__price', text: item.formattedPrice }),
    createElement('button', {
      className: 'btn btn--primary',
      text: 'Add to cart',
      attrs: { type: 'button', 'data-action': 'add' },
    })
  );

  const body = createElement(
    'div',
    { className: 'special__body' },
    createElement('span', { className: 'special__label', text: `Chef's pick for ${weekday}` }),
    createElement('h3', { className: 'special__name', text: item.title }),
    createElement('p', { className: 'special__desc', text: item.summary }),
    footer
  );

  if (item.badge) {
    media.append(createElement('span', { className: 'menu-card__badge', text: item.badge }));
  }

  return createElement('article', { className: 'special__card' }, media, body);
}
