import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ChevronDown, ChevronUp, MessageSquare, Star, X } from 'lucide-react';
import { useEffect, useState, type PointerEvent, type ReactNode } from 'react';
import { categoryLabel, initials, type Review } from './reviews';

const PAGE_SIZE = 6;
const tiltSpring = { stiffness: 220, damping: 22, mass: 0.6 };

/* Deterministic resting poses, cycled by index (degrees / px). */
const ROT_Z = [-3.5, 2.5, -2, 3.5, -3, 2];
const ROT_X = [4, -3, 2, -4, 3, -2];
const ROT_Y = [-4, 3, -2, 4, -3, 2];
const OFFSET_Y = [0, 18, -10, 10, -6, 14];
const FLOAT_S = [4.5, 5.2, 6, 4.8, 5.6, 5];
const CURSOR_TILT = 8; // max degrees of cursor-follow tilt while hovered

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const on = () => setMatches(mql.matches);
    on();
    mql.addEventListener('change', on);
    return () => mql.removeEventListener('change', on);
  }, [query]);
  return matches;
}

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function relativeTime(iso: string) {
  const secs = (new Date(iso).getTime() - Date.now()) / 1000;
  const abs = Math.abs(secs);
  if (abs < 60) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(secs / 60), 'minute');
  if (abs < 86_400) return rtf.format(Math.round(secs / 3600), 'hour');
  if (abs < 604_800) return rtf.format(Math.round(secs / 86_400), 'day');
  if (abs < 2_592_000) return rtf.format(Math.round(secs / 604_800), 'week');
  if (abs < 31_536_000) return rtf.format(Math.round(secs / 2_592_000), 'month');
  return rtf.format(Math.round(secs / 31_536_000), 'year');
}

interface FeedbackWallProps {
  reviews: Review[];
  newIds: Set<string>;
  onRemove: (id: string) => void;
  /** Rendered at the end of the header row (e.g. the "Write a Review" button). */
  action?: ReactNode;
}

export function FeedbackWall({ reviews, newIds, onRemove, action }: FeedbackWallProps) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reduceMotion = !!useReducedMotion();

  const shown = reviews.slice(0, limit);
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / (reviews.length || 1);

  return (
    <div role="region" aria-label="Client feedback wall" className="flex flex-col">
      {/* Summary */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <h3 className="flex items-center gap-2 text-sm font-medium text-white">
            <MessageSquare className="h-4 w-4 text-blue-400" />
            Client Feedback Wall
          </h3>
          <div className="flex items-center gap-1.5 text-sm text-neutral-400">
            <Star className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
            <span className="font-medium text-white">{avg.toFixed(1)}</span>
            <span>· {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
          </div>
        </div>
        {action}
      </div>

      {/* Floating, tilted card cluster */}
      <motion.ul
        layout
        className="grid grid-cols-1 gap-6 px-2 py-6 md:grid-cols-2 md:gap-8 md:px-0 lg:grid-cols-3"
        style={{ perspective: 1100, transformStyle: 'preserve-3d' }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((review, i) => (
            <FloatingCard
              key={review.id}
              index={i}
              review={review}
              isNew={newIds.has(review.id)}
              isDesktop={isDesktop}
              canHover={canHover}
              reduceMotion={reduceMotion}
              focused={focusedId === review.id}
              onFocusChange={(on) => setFocusedId((prev) => (on ? review.id : prev === review.id ? null : prev))}
              onRemove={review.local ? () => onRemove(review.id) : undefined}
            />
          ))}
        </AnimatePresence>
      </motion.ul>

      {reviews.length > PAGE_SIZE && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setLimit((l) => (l >= reviews.length ? PAGE_SIZE : l + PAGE_SIZE))}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-neutral-300 backdrop-blur-md transition hover:border-blue-400/30 hover:text-white"
          >
            {limit >= reviews.length ? (
              <>
                Show less <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Show more · {reviews.length - limit} <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

interface FloatingCardProps {
  index: number;
  review: Review;
  isNew: boolean;
  isDesktop: boolean;
  canHover: boolean;
  reduceMotion: boolean;
  focused: boolean;
  onFocusChange: (on: boolean) => void;
  onRemove?: () => void;
}

function FloatingCard({ index, review, isNew, isDesktop, canHover, reduceMotion, focused, onFocusChange, onRemove }: FloatingCardProps) {
  const k = index % ROT_Z.length;
  const gentle = isDesktop ? 1 : 0.55; // ±2deg-ish on mobile
  const offsetY = isDesktop ? OFFSET_Y[k] : OFFSET_Y[k] * 0.35;

  // Resting pose as springs, so poses re-settle smoothly when a new review shifts indices.
  const baseZ = useSpring(ROT_Z[k] * gentle, tiltSpring);
  const baseX = useSpring(ROT_X[k] * gentle, tiltSpring);
  const baseY = useSpring(ROT_Y[k] * gentle, tiltSpring);
  useEffect(() => {
    baseZ.set(ROT_Z[k] * gentle);
    baseX.set(ROT_X[k] * gentle);
    baseY.set(ROT_Y[k] * gentle);
  }, [k, gentle, baseZ, baseX, baseY]);

  // 0 = resting tilt, 1 = straightened & lifted.
  const lift = useSpring(0, tiltSpring);
  useEffect(() => lift.set(focused ? 1 : 0), [focused, lift]);

  // Cursor-follow tilt (desktop hover only).
  const px = useSpring(0, tiltSpring);
  const py = useSpring(0, tiltSpring);

  const rotateZ = useTransform([baseZ, lift] as MotionValue<number>[], ([b, l]: number[]) => b * (1 - l));
  const rotateX = useTransform([baseX, lift, py] as MotionValue<number>[], ([b, l, p]: number[]) => b * (1 - l) + p);
  const rotateY = useTransform([baseY, lift, px] as MotionValue<number>[], ([b, l, p]: number[]) => b * (1 - l) + p);
  const scale = useTransform(lift, (l) => 1 + l * 0.04);
  const zIndex = useMotionValue(1);
  useEffect(() => zIndex.set(focused ? 20 : 1), [focused, zIndex]);

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!canHover || reduceMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    px.set(nx * CURSOR_TILT * 2);
    py.set(-ny * CURSOR_TILT * 2);
  };
  const resetCursor = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <motion.li
      layout
      data-review-card
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 180, damping: 20, delay: Math.min(index, 5) * 0.07 }}
      style={{ zIndex, transformStyle: 'preserve-3d' }}
      className="relative"
    >
      {/* Idle float + vertical stagger */}
      <motion.div
        className="h-full"
        style={{ transformStyle: 'preserve-3d' }}
        initial={false}
        animate={
          reduceMotion || focused
            ? { y: offsetY }
            : { y: [offsetY, offsetY - 6, offsetY] }
        }
        transition={
          reduceMotion || focused
            ? { type: 'spring', stiffness: 200, damping: 22 }
            : { duration: FLOAT_S[k], ease: 'easeInOut', repeat: Infinity, delay: k * 0.35 }
        }
      >
        <motion.article
          onPointerEnter={(e) => e.pointerType === 'mouse' && onFocusChange(true)}
          onPointerLeave={(e) => {
            if (e.pointerType !== 'mouse') return;
            onFocusChange(false);
            resetCursor();
          }}
          onPointerMove={onPointerMove}
          // Tap (touch) or keyboard focus lifts the card; tapping elsewhere blurs it back.
          onFocus={() => onFocusChange(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) onFocusChange(false);
          }}
          tabIndex={0}
          style={{ rotateX, rotateY, rotateZ, scale }}
          className={`group relative flex h-full flex-col rounded-3xl border bg-white/[0.03] p-5 outline-none backdrop-blur-md transition-[border-color,box-shadow] duration-300 ${
            focused
              ? 'border-red-500/40 shadow-[0_12px_40px_rgba(220,38,38,0.15),0_0_0_1px_rgba(96,165,250,0.15)]'
              : isNew
                ? 'border-red-500/40 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7),0_0_28px_rgba(239,68,68,0.18)]'
                : 'border-white/10 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)]'
          }`}
        >
          <CardContent review={review} isNew={isNew} focused={focused} onRemove={onRemove} />
        </motion.article>
      </motion.div>
    </motion.li>
  );
}

function CardContent({ review, isNew, focused, onRemove }: { review: Review; isNew: boolean; focused: boolean; onRemove?: () => void }) {
  return (
    <>
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/[0.06] text-sm font-medium text-white">
          {review.photo ? (
            <img src={review.photo} alt="" className="h-full w-full rounded-full object-cover" draggable={false} />
          ) : (
            initials(review.name)
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="truncate text-sm font-medium text-white">{review.name}</p>
            {isNew && (
              <motion.span
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.2 }}
                className="rounded-full border border-red-500/40 bg-red-500/15 px-2 py-0.5 text-[10px] font-medium text-rose-200"
              >
                New Review ✨
              </motion.span>
            )}
          </div>
          {review.role && <p className="truncate text-xs text-neutral-400">{review.role}</p>}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                strokeWidth={1.5}
                className={`h-3.5 w-3.5 ${n <= review.rating ? 'fill-rose-500 text-rose-500' : 'fill-transparent text-white/20'}`}
              />
            ))}
          </div>
          <time dateTime={review.createdAt} className="text-[11px] text-neutral-500">
            {relativeTime(review.createdAt)}
          </time>
        </div>
      </div>

      <p className="mt-4 flex-1 text-sm leading-relaxed text-neutral-200">{review.message}</p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-neutral-300">
          {categoryLabel(review.category)}
        </span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className={`flex items-center gap-1 rounded-full px-2 py-1 text-[11px] text-neutral-500 transition hover:text-white focus-visible:opacity-100 ${
              focused ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <X className="h-3 w-3" /> Remove
          </button>
        )}
      </div>
    </>
  );
}
