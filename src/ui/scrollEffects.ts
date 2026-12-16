import { createElement } from '../utils/dom.js';

const SHOW_BUTTON_AFTER = 400;

export function initScrollEffects(): void {
  const header = document.querySelector<HTMLElement>('.header');
  const button = createElement('button', {
    className: 'back-to-top',
    text: '↑',
    attrs: { type: 'button', 'aria-label': 'Back to top' },
  });
  document.body.append(button);

  let ticking = false;

  const update = (): void => {
    const y = window.scrollY;
    header?.classList.toggle('header--scrolled', y > 10);
    button.classList.toggle('is-visible', y > SHOW_BUTTON_AFTER);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  });

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  update();
}
