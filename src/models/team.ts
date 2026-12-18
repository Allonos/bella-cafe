import type { TeamMember } from '../types.js';
import { isRecord } from '../utils/guards.js';

export function isTeamMember(value: unknown): value is TeamMember {
  if (!isRecord(value)) return false;
  const { name, role, image, bio } = value;
  return (
    typeof name === 'string' &&
    typeof role === 'string' &&
    typeof image === 'string' &&
    typeof bio === 'string'
  );
}

export function parseTeam(raw: unknown): TeamMember[] {
  if (!Array.isArray(raw)) {
    throw new TypeError('Team data must be an array');
  }
  return raw.filter(isTeamMember);
}
