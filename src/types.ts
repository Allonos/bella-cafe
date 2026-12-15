export const PAGE_IDS = ['home', 'menu', 'about', 'gallery', 'contact'] as const;

export type PageId = (typeof PAGE_IDS)[number];

export function isPageId(value: string | undefined): value is PageId {
  return PAGE_IDS.some((page) => page === value);
}
