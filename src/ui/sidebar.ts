export function initSidebar(): void {
  const burger = document.getElementById('burger');
  const sidebar = document.getElementById('navSidebar');
  const overlay = document.getElementById('navOverlay');
  const closeButton = document.getElementById('sidebarClose');
  if (!burger || !sidebar || !overlay || !closeButton) return;

  const isOpen = (): boolean => sidebar.classList.contains('is-open');

  const setOpen = (open: boolean): void => {
    burger.classList.toggle('is-open', open);
    sidebar.classList.toggle('is-open', open);
    overlay.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    sidebar.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('no-scroll', open);
  };

  burger.addEventListener('click', () => setOpen(!isOpen()));
  overlay.addEventListener('click', () => setOpen(false));
  closeButton.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) setOpen(false);
  });
}
