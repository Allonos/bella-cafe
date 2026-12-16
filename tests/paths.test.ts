import { createPaths } from '../src/services/paths.js';

describe('createPaths', () => {
  test('builds data and asset URLs from the site root', () => {
    const paths = createPaths('http://127.0.0.1:5500/');
    expect(paths.data('menu.json')).toBe('http://127.0.0.1:5500/data/menu.json');
    expect(paths.asset('food1.jpg')).toBe('http://127.0.0.1:5500/assets/food1.jpg');
  });

  test('works when the site lives in a sub-folder', () => {
    const paths = createPaths(new URL('../', 'https://allonos.github.io/bella-cafe/dist/main.js'));
    expect(paths.data('team.json')).toBe('https://allonos.github.io/bella-cafe/data/team.json');
  });
});
