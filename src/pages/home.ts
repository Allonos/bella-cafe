import { loadMenu } from '../services/api.js';
import type { SitePaths } from '../services/paths.js';
import { cartStore, visitCountedStore, visitsStore } from '../services/stores.js';
import { createSpecialCard } from '../ui/specialCard.js';
import { showToast } from '../ui/toast.js';
import { createElement } from '../utils/dom.js';
import { ordinal } from '../utils/format.js';
import { pickDailySpecial } from '../utils/menuFilters.js';
import { getGreeting } from '../utils/time.js';

export function countVisit(): number {
  let visits = visitsStore.read();

  if (!visitCountedStore.read()) {
    visits += 1;
    visitsStore.write(visits);
    visitCountedStore.write(true);
  }

  return visits;
}

export function visitMessage(visits: number): string {
  if (visits <= 1) return 'Welcome! It’s your first visit, enjoy.';
  return `Welcome back! This is your ${ordinal(visits)} visit.`;
}

function showSpecial(container: HTMLElement, paths: SitePaths, date: Date): void {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });

  loadMenu(paths.data('menu.json'))
    .then((menu) => {
      const special = pickDailySpecial(menu, date);
      if (!special) throw new Error('The menu is empty');

      const card = createSpecialCard(special, paths.asset(special.image), weekday);
      card.querySelector('[data-action="add"]')?.addEventListener('click', () => {
        const cart = cartStore.read();
        cart.add(special.id);
        cartStore.write(cart);
        showToast(`${special.title} added to your order.`, 'success');
      });
      container.replaceChildren(card);
    })
    .catch(() => {
      container.replaceChildren(
        createElement('p', {
          className: 'special__message',
          text: 'Today’s special is not available right now. Please check the menu.',
        })
      );
    })
    .finally(() => {
      container.classList.remove('is-loading');
      container.setAttribute('aria-busy', 'false');
    });
}

export function initHomePage(paths: SitePaths): void {
  const now = new Date();
  const greeting = document.getElementById('greeting');
  const visitCount = document.getElementById('visitCount');
  const special = document.getElementById('todaySpecial');

  if (greeting) greeting.textContent = getGreeting(now.getHours());
  if (visitCount) visitCount.textContent = visitMessage(countVisit());
  if (special) showSpecial(special, paths, now);
}
