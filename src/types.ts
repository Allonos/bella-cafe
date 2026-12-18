export const PAGE_IDS = ['home', 'menu', 'about', 'gallery', 'contact'] as const;

export type PageId = (typeof PAGE_IDS)[number];

export function isPageId(value: string | undefined): value is PageId {
  return PAGE_IDS.some((page) => page === value);
}

export enum Category {
  Breakfast = 'breakfast',
  Lunch = 'lunch',
  Drinks = 'drinks',
  Desserts = 'desserts',
}

export type Price = number;

export type CategoryFilter = Category | 'all';

export type SortOption = 'featured' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

export interface MenuItemData {
  id: number;
  name: string;
  category: Category;
  price: Price;
  description: string;
  image: string;
  vegetarian?: boolean;
  hot?: boolean;
  glutenFree?: boolean;
}

export type CartLine = [itemId: number, quantity: number];

export interface MenuQuery {
  category: CategoryFilter;
  search: string;
  sort: SortOption;
}

export interface TeamMember {
  name: string;
  role: string;
  image: string;
  bio: string;
}

export type Theme = 'light' | 'dark';

export type ToastType = 'info' | 'success' | 'error';

export type CookieConsent = 'accepted' | 'declined';

export type PartOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export type ContactReason = 'question' | 'reservation' | 'event' | 'feedback';

export interface Reservation {
  date: string;
  time: string;
  guests: number;
}

export interface ContactMessage {
  name: string;
  email: string;
  reason: ContactReason;
  message: string;
  reservation?: Reservation;
}
