export const REVIEW_CATEGORIES = [
  { id: 'product', emoji: '💡', label: 'Product Design' },
  { id: 'backend', emoji: '🛠️', label: 'Backend / API' },
  { id: 'fullstack', emoji: '✨', label: 'Full Stack' },
  { id: 'microservices', emoji: '🚀', label: 'Microservices' },
  { id: 'general', emoji: '💬', label: 'General' },
] as const;

export type ReviewCategoryId = (typeof REVIEW_CATEGORIES)[number]['id'];

export interface Review {
  id: string;
  name: string;
  role: string;
  rating: number; // 1–5
  category: ReviewCategoryId;
  message: string;
  photo?: string; // data URL or image URL; falls back to initials
  createdAt: string; // ISO timestamp
  /** True for reviews submitted from this browser (stored in localStorage). */
  local?: boolean;
}

export const MAX_REVIEW_CHARS = 350;

export function categoryLabel(id: ReviewCategoryId) {
  const c = REVIEW_CATEGORIES.find((x) => x.id === id);
  return c ? `${c.emoji} ${c.label}` : id;
}

export function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  );
}

/**
 * PLACEHOLDER seed reviews for layout only. Replace with real client reviews
 * (with their permission) before publishing — invented reviews presented as
 * genuine damage a portfolio's credibility.
 */
export const SEED_REVIEWS: Review[] = [
  {
    id: 'seed-1',
    name: 'Placeholder Client',
    role: 'Tech Lead at Fintech Startup',
    rating: 5,
    category: 'microservices',
    message:
      'Broke our monolith into clean, independently deployable services without a single outage. Clear docs and great communication throughout.',
    createdAt: '2026-12-16T10:00:00Z',
  },
  {
    id: 'seed-2',
    name: 'Placeholder Client',
    role: 'Founder at SaaS Company',
    rating: 5,
    category: 'backend',
    message:
      'Our API latency dropped noticeably after the caching and query work. Thoughtful about edge cases most people miss.',
    createdAt: '2026-12-02T10:00:00Z',
  },
  {
    id: 'seed-3',
    name: 'Placeholder Client',
    role: 'Product Manager at Agency',
    rating: 4,
    category: 'fullstack',
    message: 'Shipped the AI chat feature end to end, from Spring Boot streaming backend to a polished UI, ahead of schedule.',
    createdAt: '2026-11-20T10:00:00Z',
  },
];
