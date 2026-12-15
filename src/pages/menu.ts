export function initMenuPage(): void {
  const tabList = document.querySelector<HTMLElement>('.menu__tabs');
  const tabs = document.querySelectorAll<HTMLButtonElement>('.menu__tab');
  const cards = document.querySelectorAll<HTMLElement>('.menu-card');
  if (!tabList || tabs.length === 0) return;

  const showCategory = (category: string): void => {
    tabs.forEach((tab) => {
      tab.classList.toggle('menu__tab--active', tab.dataset.tab === category);
    });
    cards.forEach((card) => {
      card.classList.toggle('is-hidden', card.dataset.category !== category);
    });
  };

  tabList.addEventListener('click', (event) => {
    const tab = (event.target as HTMLElement).closest<HTMLButtonElement>('.menu__tab');
    if (tab?.dataset.tab) showCategory(tab.dataset.tab);
  });

  showCategory(tabs[0].dataset.tab ?? 'breakfast');
}
