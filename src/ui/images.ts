export function initImageFadeIn(root: ParentNode = document): void {
  const images = root.querySelectorAll<HTMLImageElement>('main img');

  images.forEach((image) => {
    if (image.complete) return;

    image.classList.add('fade-image');
    image.addEventListener('load', () => image.classList.add('is-loaded'), { once: true });
    image.addEventListener('error', () => image.classList.add('is-loaded'), { once: true });
  });
}
