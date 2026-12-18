import { isPageId, type PageId } from './types.js';
import { initSidebar } from './ui/sidebar.js';
import {
  applyTheme,
  getCurrentTheme,
  getPreferredTheme,
  initThemeToggle,
  saveTheme,
} from './ui/theme.js';
import { initCookieBanner } from './ui/cookieBanner.js';
import { initCartBadge } from './ui/cartBadge.js';
import { initScrollEffects } from './ui/scrollEffects.js';
import { initImageFadeIn } from './ui/images.js';
import { initAboutPage } from './pages/about.js';
import { initGalleryPage } from './pages/gallery.js';
import { initHomePage } from './pages/home.js';
import { initMenuPage } from './pages/menu.js';
import { createPaths, type SitePaths } from './services/paths.js';
import { initContactPage } from './pages/contact.js';

const paths = createPaths(new URL('../', import.meta.url));

applyTheme(getPreferredTheme());

function initPage(page: PageId, sitePaths: SitePaths): void {
  switch (page) {
    case 'home':
      initHomePage(sitePaths);
      break;
    case 'menu':
      initMenuPage(sitePaths);
      break;
    case 'about':
      void initAboutPage(sitePaths);
      break;
    case 'contact':
      initContactPage();
      break;
    case 'gallery':
      initGalleryPage();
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
  initThemeToggle();
  initCookieBanner(() => saveTheme(getCurrentTheme()));
  initCartBadge();
  initScrollEffects();
  initImageFadeIn();
  initPage(page, paths);
});

window.addEventListener('load', () => {
  document.documentElement.classList.remove('preload');
});
