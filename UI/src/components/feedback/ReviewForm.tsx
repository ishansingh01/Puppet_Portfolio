import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Loader2, Star } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AvatarUpload, type AvatarValue } from './AvatarUpload';
import { MAX_REVIEW_CHARS, REVIEW_CATEGORIES, initials, type Review, type ReviewCategoryId } from './reviews';
import { submitReview } from './submitFeedback';

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Great', 'Outstanding'];
const MIN_REVIEW_CHARS = 20;

const labelClass = 'text-xs font-medium uppercase tracking-[0.14em] text-neutral-400';
const inputClass =
  'w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none transition focus:border-blue-400/60 focus:bg-white/[0.05] focus:ring-1 focus:ring-blue-400/20';

interface Errors {
  name?: string;
  rating?: string;
  message?: string;
}

interface ReviewFormProps {
  onSubmitted: (review: Review) => void;
  onError: () => void;
}

export function ReviewForm({ onSubmitted, onError }: ReviewFormProps) {
  const [photo, setPhoto] = useState<AvatarValue | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState<ReviewCategoryId>('general');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'submitting'>('idle');

  const words = message.trim() ? message.trim().split(/\s+/).length : 0;
  const shownRating = hoverRating || rating;

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = 'Please add your name.';
    if (!rating) e.rating = 'Pick a star rating.';
    if (message.trim().length < MIN_REVIEW_CHARS) e.message = `Write at least ${MIN_REVIEW_CHARS} characters.`;
    return e;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    const review: Review = {
      id: crypto.randomUUID(),
      name: name.trim(),
      role: role.trim(),
      rating,
      category,
      message: message.trim(),
      photo: photo?.dataUrl,
      createdAt: new Date().toISOString(),
    };

    setStatus('submitting');
    try {
      await submitReview(review);
      // The parent closes the modal, which unmounts (and so resets) this form.
      onSubmitted(review);
    } catch {
      setStatus('idle');
      onError();
    }
  };

  const clearError = (key: keyof Errors) => errors[key] && setErrors((er) => ({ ...er, [key]: undefined }));

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6"
    >
      <AvatarUpload value={photo} onChange={setPhoto} fallbackInitials={name.trim() ? initials(name) : undefined} />

      {/* Identity */}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={labelClass}>
            Full name <span className="text-rose-400">*</span>
          </span>
          <input
            className={`${inputClass} ${errors.name ? 'border-red-500/60' : ''}`}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
            placeholder="John Doe"
            autoComplete="name"
            maxLength={60}
            aria-invalid={!!errors.name}
          />
          <FieldError message={errors.name} />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Role / Company</span>
          <input
            className={inputClass}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Tech Lead at Acme Corp"
            autoComplete="organization-title"
            maxLength={80}
          />
        </label>
      </div>

      {/* Rating */}
      <fieldset>
        <legend className={`${labelClass} mb-2`}>
          Rating <span className="text-rose-400">*</span>
        </legend>
        <div className="flex items-center gap-3">
          <div className="flex" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHoverRating(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                onMouseEnter={() => setHoverRating(n)}
                onFocus={() => setHoverRating(n)}
                onBlur={() => setHoverRating(0)}
                onClick={() => {
                  setRating(n);
                  clearError('rating');
                }}
                whileHover={{ scale: 1.18, y: -2 }}
                whileTap={{ scale: 0.88 }}
                className="rounded-full p-1 outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60"
              >
                <Star
                  strokeWidth={1.5}
                  className={`h-7 w-7 transition-colors duration-200 ${
                    n <= shownRating
                      ? 'fill-rose-500 text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.65)]'
                      : 'fill-transparent text-white/20'
                  }`}
                />
              </motion.button>
            ))}
          </div>
          <span className="text-sm text-neutral-400">{RATING_LABELS[shownRating]}</span>
        </div>
        <FieldError message={errors.rating} />
      </fieldset>

      {/* Category */}
      <fieldset>
        <legend className={`${labelClass} mb-3`}>Project category</legend>
        <div className="flex flex-wrap gap-2">
          {REVIEW_CATEGORIES.map((c) => {
            const active = c.id === category;
            return (
              <motion.button
                key={c.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                aria-pressed={active}
                onClick={() => setCategory(c.id)}
                className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                  active
                    ? 'border-blue-400/40 bg-blue-500/15 text-blue-100 shadow-[0_0_20px_rgba(59,130,246,0.18)]'
                    : 'border-white/15 bg-white/5 text-neutral-300 hover:border-white/35 hover:text-white'
                }`}
              >
                <span className="mr-1.5" aria-hidden>
                  {c.emoji}
                </span>
                {c.label}
              </motion.button>
            );
          })}
        </div>
      </fieldset>

      {/* Review */}
      <label className="flex flex-col gap-2">
        <span className={labelClass}>
          Your review <span className="text-rose-400">*</span>
        </span>
        <textarea
          rows={5}
          className={`${inputClass} resize-none leading-relaxed ${errors.message ? 'border-red-500/60' : ''}`}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value.slice(0, MAX_REVIEW_CHARS));
            clearError('message');
          }}
          placeholder="Write your review here... How was the experience, technical execution, and collaboration?"
          aria-invalid={!!errors.message}
        />
        <div className="flex items-start justify-between gap-4">
          <FieldError message={errors.message} />
          <span
            className={`ml-auto shrink-0 font-mono text-[11px] tabular-nums ${
              message.length >= MAX_REVIEW_CHARS * 0.9 ? 'text-rose-400' : 'text-neutral-500'
            }`}
          >
            {words} {words === 1 ? 'word' : 'words'} · {message.length}/{MAX_REVIEW_CHARS}
          </span>
        </div>
      </label>

      {/* Submit */}
      <motion.button
        type="submit"
        disabled={status === 'submitting'}
        whileTap={status === 'idle' ? { scale: 0.98 } : undefined}
        className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-neutral-200 disabled:cursor-wait"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={status}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-2"
          >
            {status === 'submitting' && (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Posting review…
              </>
            )}
            {status === 'idle' && (
              <>
                Submit Review <ArrowRight className="h-4 w-4" />
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-1 text-xs text-rose-400"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
