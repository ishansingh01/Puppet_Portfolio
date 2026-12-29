import type { Review } from './reviews';

/**
 * Sends a review to VITE_FEEDBACK_ENDPOINT (any JSON-accepting endpoint:
 * Formspree, Getform, your own Spring Boot controller, ...). The photo, if
 * any, is a small JPEG data URL.
 *
 * With no endpoint configured, the send is simulated: the review still shows
 * on the submitter's own wall (localStorage) but is not delivered anywhere.
 */
export async function submitReview(review: Review): Promise<void> {
  const endpoint = import.meta.env.VITE_FEEDBACK_ENDPOINT as string | undefined;

  if (!endpoint) {
    if (import.meta.env.DEV) {
      console.info('[reviews] VITE_FEEDBACK_ENDPOINT not set; simulating submit:', { ...review, photo: review.photo ? '(data URL)' : undefined });
    }
    await new Promise((r) => setTimeout(r, 900));
    return;
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(review),
  });

  if (!res.ok) {
    throw new Error(`Review request failed (${res.status})`);
  }
}
