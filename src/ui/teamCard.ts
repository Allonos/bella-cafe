import type { TeamMember } from '../types.js';
import { createElement } from '../utils/dom.js';

export function createTeamCard(member: TeamMember, imageSrc: string): HTMLElement {
  const { name, role, bio } = member;

  return createElement(
    'article',
    { className: 'team-card', attrs: { tabindex: '0' } },
    createElement(
      'div',
      { className: 'team-card__img-wrap' },
      createElement('img', {
        className: 'team-card__img',
        attrs: { src: imageSrc, alt: name, loading: 'lazy' },
      })
    ),
    createElement('h4', { className: 'team-card__name', text: name }),
    createElement('p', { className: 'team-card__role', text: role }),
    createElement('p', { className: 'team-card__bio', text: bio })
  );
}
