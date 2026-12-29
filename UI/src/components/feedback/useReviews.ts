import { useCallback, useEffect, useState } from 'react';
import { SEED_REVIEWS, type Review } from './reviews';

const STORAGE_KEY = 'portfolio.reviews.v1';
const MAX_STORED = 20;

function loadLocal(): Review[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Review[]).filter((r) => r && typeof r.id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Reviews shown on the wall: this browser's submissions (persisted in
 * localStorage, newest first) followed by the seed reviews.
 */
export function useReviews() {
  const [localReviews, setLocalReviews] = useState<Review[]>(loadLocal);
  const [newIds, setNewIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localReviews.slice(0, MAX_STORED)));
    } catch {
      // Quota exceeded or storage disabled: keep working in memory only.
    }
  }, [localReviews]);

  const addReview = useCallback((review: Review) => {
    setLocalReviews((prev) => [{ ...review, local: true }, ...prev].slice(0, MAX_STORED));
    setNewIds((prev) => new Set(prev).add(review.id));
  }, []);

  const removeReview = useCallback((id: string) => {
    setLocalReviews((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return { reviews: [...localReviews, ...SEED_REVIEWS], newIds, addReview, removeReview };
}
