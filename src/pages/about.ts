import { loadMenu, loadTeam } from '../services/api.js';
import type { SitePaths } from '../services/paths.js';
import { animateCount, onFirstVisible } from '../ui/countUp.js';
import { createTeamCard } from '../ui/teamCard.js';
import { createElement } from '../utils/dom.js';
import { yearsSince } from '../utils/time.js';

function initTeamBios(grid: HTMLElement): void {
  const toggleBio = (event: MouseEvent | FocusEvent, isActive: boolean): void => {
    const card = (event.target as HTMLElement).closest<HTMLElement>('.team-card');
    if (!card) return;

    const related = event.relatedTarget;
    if (related instanceof Node && card.contains(related)) return;

    card.classList.toggle('is-active', isActive);
  };

  grid.addEventListener('mouseover', (event) => toggleBio(event, true));
  grid.addEventListener('mouseout', (event) => toggleBio(event, false));
  grid.addEventListener('focusin', (event) => toggleBio(event, true));
  grid.addEventListener('focusout', (event) => toggleBio(event, false));
}

async function loadTeamAndStats(
  paths: SitePaths,
  grid: HTMLElement,
  menuStat: HTMLElement | null
): Promise<void> {
  try {
    const [team, menu] = await Promise.all([
      loadTeam(paths.data('team.json')),
      loadMenu(paths.data('menu.json')),
    ]);

    grid.replaceChildren(
      ...team.map((member) => createTeamCard(member, paths.asset(member.image)))
    );
    if (menuStat) menuStat.textContent = String(menu.length);
  } catch {
    grid.replaceChildren(
      createElement('p', {
        className: 'about__team-message',
        text: 'Sorry, we could not load our team right now.',
      })
    );
  } finally {
    grid.setAttribute('aria-busy', 'false');
  }
}

export async function initAboutPage(paths: SitePaths): Promise<void> {
  const grid = document.getElementById('teamGrid');
  const stats = document.querySelector<HTMLElement>('.about__stats');
  if (!grid || !stats) return;

  const yearsStat = stats.querySelector<HTMLElement>('[data-since]');
  if (yearsStat) {
    yearsStat.textContent = String(yearsSince(Number(yearsStat.dataset.since), new Date()));
  }

  initTeamBios(grid);
  await loadTeamAndStats(paths, grid, stats.querySelector('[data-stat="menu"]'));

  onFirstVisible(stats, () => {
    stats.querySelectorAll<HTMLElement>('.about__stat-value').forEach((value) => {
      animateCount(value);
    });
  });
}
