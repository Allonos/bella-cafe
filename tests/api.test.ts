import {
  delay,
  HttpError,
  loadJSON,
  loadMenu,
  loadTeam,
  preloadImage,
} from '../src/services/api.js';
import menuData from '../data/menu.json';
import teamData from '../data/team.json';

function mockFetch(body: unknown, status = 200): jest.Mock {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
  globalThis.fetch = fetchMock;
  return fetchMock;
}

describe('api', () => {
  test('loadJSON fetches the url and passes the body to the parser', async () => {
    const fetchMock = mockFetch({ value: 42 });
    const result = await loadJSON('data/test.json', (raw) => raw as { value: number });

    expect(fetchMock).toHaveBeenCalledWith('data/test.json');
    expect(result.value).toBe(42);
  });

  test('loadJSON throws HttpError when the response is not ok', async () => {
    mockFetch(null, 404);
    await expect(loadJSON('data/missing.json', (raw) => raw)).rejects.toThrow(HttpError);
    await expect(loadJSON('data/missing.json', (raw) => raw)).rejects.toMatchObject({
      status: 404,
    });
  });

  test('loadJSON passes parser errors to the caller', async () => {
    mockFetch({ not: 'a menu' });
    await expect(loadMenu('data/menu.json')).rejects.toThrow(TypeError);
  });

  test('loadMenu and loadTeam turn the real data files into objects', async () => {
    mockFetch(menuData);
    const menu = await loadMenu('data/menu.json');
    expect(menu).toHaveLength(16);
    expect(menu[0].title).toBe('Avocado Toast');

    mockFetch(teamData);
    const team = await loadTeam('data/team.json');
    expect(team.map((member) => member.name)).toContain('James Chen');
  });

  test('then/catch/finally run in the expected order', async () => {
    mockFetch(null, 500);
    const steps: string[] = [];

    await loadMenu('data/menu.json')
      .then(() => steps.push('then'))
      .catch(() => steps.push('catch'))
      .finally(() => steps.push('finally'));

    expect(steps).toEqual(['catch', 'finally']);
  });

  test('delay resolves after the given time', async () => {
    jest.useFakeTimers();
    let done = false;
    const waiting = delay(1000).then(() => {
      done = true;
    });

    jest.advanceTimersByTime(999);
    await Promise.resolve();
    expect(done).toBe(false);

    jest.advanceTimersByTime(1);
    await waiting;
    expect(done).toBe(true);
    jest.useRealTimers();
  });

  test('preloadImage resolves on load and rejects on error', async () => {
    const created: HTMLImageElement[] = [];
    const OriginalImage = window.Image;
    window.Image = class extends OriginalImage {
      constructor() {
        super();
        created.push(this);
      }
    };

    const ok = preloadImage('cafe.jpg');
    created[0].dispatchEvent(new Event('load'));
    await expect(ok).resolves.toBe(created[0]);

    const broken = preloadImage('missing.jpg');
    created[1].dispatchEvent(new Event('error'));
    await expect(broken).rejects.toThrow('Could not load image: missing.jpg');

    window.Image = OriginalImage;
  });
});
