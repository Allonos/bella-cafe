import { readFileSync } from 'fs';
import { join } from 'path';
import { initAboutPage } from '../src/pages/about.js';
import { createPaths } from '../src/services/paths.js';
import menuData from '../data/menu.json';
import teamData from '../data/team.json';

const paths = createPaths('http://localhost/');
const pageHtml = readFileSync(join(__dirname, '..', 'pages', 'about.html'), 'utf8');
const mainHtml = pageHtml.slice(pageHtml.indexOf('<main>'), pageHtml.indexOf('</main>') + 7);

function mockFetch(teamOk = true): jest.Mock {
  const fetchMock = jest.fn((url: string) =>
    Promise.resolve({
      ok: teamOk || !url.endsWith('team.json'),
      status: 500,
      json: () => Promise.resolve(url.endsWith('team.json') ? teamData : menuData),
    })
  );
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

const statValues = (): string[] =>
  Array.from(document.querySelectorAll('.about__stat-value')).map((el) => el.textContent ?? '');

function hover(from: Element | null, to: Element | null): void {
  from?.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: to }));
  to?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, relatedTarget: from }));
}

describe('about page', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2027, 2, 1) });
    document.body.innerHTML = mainHtml;
    Element.prototype.getBoundingClientRect = () => ({ top: 5000, bottom: 5100 }) as DOMRect;
  });

  afterEach(() => jest.useRealTimers());

  test('loads team and menu together and fills in the cards and stats', async () => {
    const fetchMock = mockFetch();
    await initAboutPage(paths);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const names = Array.from(document.querySelectorAll('.team-card__name')).map(
      (el) => el.textContent
    );
    expect(names).toEqual(['Sofia Martinez', 'James Chen', 'Emma Thompson', 'Marco Rossi']);
    expect(document.querySelector('.team-card__img')?.getAttribute('src')).toBe(
      'http://localhost/assets/staff1.jpeg'
    );
    expect(statValues()).toEqual(['11', '16', '50K']);
  });

  test('the stats count up only after scrolling to them', async () => {
    mockFetch();
    await initAboutPage(paths);
    expect(statValues()).toEqual(['11', '16', '50K']);

    const stats = document.querySelector('.about__stats')!;
    stats.getBoundingClientRect = () => ({ top: 200, bottom: 400 }) as DOMRect;
    window.dispatchEvent(new Event('scroll'));
    expect(statValues()).toEqual(['0', '0', '0K']);

    jest.advanceTimersByTime(2000);
    expect(statValues()).toEqual(['11', '16', '50K']);
  });

  test('a bio shows on mouseover and hides on mouseout, even when moving inside the card', async () => {
    mockFetch();
    await initAboutPage(paths);

    const [first, second] = document.querySelectorAll<HTMLElement>('.team-card');
    const image = first.querySelector('.team-card__img');
    const name = first.querySelector('.team-card__name');

    hover(null, image);
    expect(first.classList).toContain('is-active');

    hover(image, name);
    expect(first.classList).toContain('is-active');

    hover(name, second);
    expect(first.classList).not.toContain('is-active');
    expect(second.classList).toContain('is-active');
  });

  test('keyboard focus also shows the bio', async () => {
    mockFetch();
    await initAboutPage(paths);

    const card = document.querySelector<HTMLElement>('.team-card')!;
    card.focus();
    expect(card.classList).toContain('is-active');
    card.blur();
    expect(card.classList).not.toContain('is-active');
  });

  test('shows a message when the team cannot be loaded', async () => {
    mockFetch(false);
    await initAboutPage(paths);

    expect(document.getElementById('teamGrid')?.textContent).toContain('could not load');
    expect(statValues()[1]).toBe('16');
  });
});
