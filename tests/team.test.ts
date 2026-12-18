import { isTeamMember, parseTeam } from '../src/models/team.js';
import teamData from '../data/team.json';

describe('team', () => {
  test('the team data file is valid', () => {
    expect(parseTeam(teamData)).toHaveLength(4);
  });

  test('isTeamMember rejects incomplete entries', () => {
    expect(isTeamMember({ name: 'Ana', role: 'Barista', image: 'a.jpg', bio: 'Hi' })).toBe(true);
    expect(isTeamMember({ name: 'Ana', role: 'Barista' })).toBe(false);
    expect(isTeamMember('Ana')).toBe(false);
  });

  test('parseTeam skips invalid entries and rejects non-arrays', () => {
    expect(parseTeam([{ name: 'Ana' }, ...teamData])).toHaveLength(4);
    expect(() => parseTeam({})).toThrow(TypeError);
  });
});
