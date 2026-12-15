import { isPageId, type PageId } from './types.js';
import { initSidebar } from './ui/sidebar.js';
import { initMenuPage } from './pages/menu.js';
import { initContactPage } from './pages/contact.js';

function initPage(page: PageId): void {
  switch (page) {
    case 'menu':
      initMenuPage();
      break;
    case 'contact':
      initContactPage();
      break;
    case 'home':
    case 'about':
    case 'gallery':
      break;
    default: {
      const unreachable: never = page;
      throw new Error(`Unknown page: ${String(unreachable)}`);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const requested = document.body.dataset.page;
  const page: PageId = isPageId(requested) ? requested : 'home';

  initSidebar();
  initPage(page);
});
