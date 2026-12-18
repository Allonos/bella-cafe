import { Lightbox } from '../ui/lightbox.js';

export function initGalleryPage(): void {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  const lightbox = new Lightbox(grid);

  grid.addEventListener('click', (event) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>('.gallery__item');
    if (item) lightbox.open(item);
  });
}
