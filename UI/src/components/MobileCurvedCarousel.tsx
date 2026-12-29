import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

const spring = { type: 'spring', stiffness: 280, damping: 30 } as const;
const CARD_WIDTH_RATIO = 0.78; // card width as a share of the track width
const SPACING_RATIO = 0.86; // horizontal gap between card centres, relative to card width

interface MobileCurvedCarouselProps {
  items: ReactNode[];
  /** Accessible name for the carousel region, e.g. "Tech stack". */
  label: string;
  /** Extra classes for the outer wrapper (it is mobile-only: `block md:hidden`). */
  className?: string;
}

/**
 * Mobile-only 3D "concave panorama" carousel. Cards sit on an inward-curving arc: the active card
 * faces the viewer, neighbours rotate toward the centre, recede and fade into the screen edges.
 *
 * A single motion value holds the fractional position; every card derives its transform from its
 * offset to that position, so swipes track the finger 1:1 and settle on a spring. Horizontal pan
 * is handled with touch-action: pan-y, so vertical page scrolling is never blocked.
 */
export function MobileCurvedCarousel({ items, label, className = '' }: MobileCurvedCarouselProps) {
  const count = items.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const [trackW, setTrackW] = useState(0);
  const [index, setIndex] = useState(0);
  const pos = useMotionValue(0);
  const panStart = useRef(0);
  const panned = useRef(false);

  const cardW = trackW * CARD_WIDTH_RATIO;
  const step = Math.max(1, cardW * SPACING_RATIO);

  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setTrackW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keep the pill/dots in sync while the position is mid-swipe.
  useMotionValueEvent(pos, 'change', (v) => {
    const i = Math.max(0, Math.min(count - 1, Math.round(v)));
    setIndex((prev) => (prev === i ? prev : i));
  });

  const goTo = (i: number) => {
    const target = Math.max(0, Math.min(count - 1, i));
    animate(pos, target, spring);
  };

  useEffect(() => () => pos.stop(), [pos]);

  const onPanStart = () => {
    pos.stop();
    panStart.current = pos.get();
    panned.current = false;
  };
  const onPan = (_: PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 6) panned.current = true;
    // Rubber-band past the ends.
    let next = panStart.current - info.offset.x / step;
    if (next < 0) next *= 0.35;
    if (next > count - 1) next = count - 1 + (next - (count - 1)) * 0.35;
    pos.set(next);
  };
  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    const projected = pos.get() - (info.velocity.x / step) * 0.2;
    const from = Math.round(panStart.current);
    // At most one card per flick keeps it controllable.
    goTo(Math.max(from - 1, Math.min(from + 1, Math.round(projected))));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(index - 1);
    }
  };

  return (
    <div className={`block md:hidden ${className}`}>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-blue-400/50"
      >
        {/* Perspective stage with soft edge fades */}
        <motion.div
          ref={trackRef}
          onPanStart={onPanStart}
          onPan={onPan}
          onPanEnd={onPanEnd}
          className="relative grid select-none overflow-x-clip pb-8 pt-4"
          style={{
            perspective: 900,
            transformStyle: 'preserve-3d',
            touchAction: 'pan-y',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
            maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          }}
        >
          {trackW > 0 &&
            items.map((item, i) => (
              <CurvedCard
                key={i}
                i={i}
                count={count}
                pos={pos}
                step={step}
                width={cardW}
                active={i === index}
                onSelect={() => {
                  if (!panned.current && i !== index) goTo(i);
                }}
              >
                {item}
              </CurvedCard>
            ))}
        </motion.div>
      </div>

      {/* Compact glass pill controls */}
      <div className="mt-4 flex justify-center">
        <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-md">
          <PillArrow label="Previous" disabled={index === 0} onClick={() => goTo(index - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </PillArrow>
          <span className="font-mono text-[11px] tabular-nums text-neutral-400">
            <span className="text-white">{String(index + 1).padStart(2, '0')}</span> / {String(count).padStart(2, '0')}
          </span>
          <div className="flex items-center gap-1.5" role="tablist" aria-label={`${label}: choose card`}>
            {items.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === index}
                aria-label={`Card ${i + 1}`}
                onClick={() => goTo(i)}
                className="flex h-5 items-center"
              >
                <motion.span
                  className="block h-1 rounded-full"
                  initial={false}
                  animate={{
                    width: i === index ? 16 : 6,
                    backgroundColor: i === index ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.25)',
                  }}
                  transition={spring}
                />
              </button>
            ))}
          </div>
          <PillArrow label="Next" disabled={index === count - 1} onClick={() => goTo(index + 1)}>
            <ChevronRight className="h-4 w-4" />
          </PillArrow>
        </div>
      </div>
    </div>
  );
}

interface CurvedCardProps {
  i: number;
  count: number;
  pos: MotionValue<number>;
  step: number;
  width: number;
  active: boolean;
  onSelect: () => void;
  children: ReactNode;
}

function CurvedCard({ i, count, pos, step, width, active, onSelect, children }: CurvedCardProps) {
  // Signed offset from the centre: 0 = active, ±1 = neighbours.
  const offset = useTransform(pos, (p) => i - p);
  const x = useTransform(offset, (o) => o * step);
  // Concave arc: neighbours turn their outer edge toward the viewer (~±35° at offset ±1).
  const rotateY = useTransform(offset, (o) => -Math.max(-1.4, Math.min(1.4, o)) * 35);
  const z = useTransform(offset, (o) => -Math.min(Math.abs(o), 1.5) * 60);
  const scale = useTransform(offset, (o) => 1 - Math.min(Math.abs(o), 1) * 0.14);
  const opacity = useTransform(offset, (o) => {
    const a = Math.abs(o);
    return a <= 1 ? 1 - a * 0.35 : Math.max(0, 0.65 - (a - 1) * 0.9);
  });
  const zIndex = useTransform(offset, (o) => count * 10 - Math.round(Math.abs(o) * 10));

  return (
    <motion.div
      onClick={onSelect}
      aria-roledescription="slide"
      aria-label={`${i + 1} of ${count}`}
      aria-hidden={!active}
      className="relative justify-self-center rounded-3xl [grid-area:1/1]"
      style={{ width, x, z, rotateY, scale, opacity, zIndex }}
    >
      <div className={`h-full ${active ? '' : 'pointer-events-none'}`}>{children}</div>
      {/* Crisp crimson/blue glow on the active card */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-3xl"
        initial={false}
        animate={{ opacity: active ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{ boxShadow: '0 0 0 1px rgba(96,165,250,0.28), 0 18px 50px -18px rgba(220,38,38,0.35), 0 0 32px rgba(59,130,246,0.14)' }}
      />
    </motion.div>
  );
}

function PillArrow({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-300 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
    >
      {children}
    </button>
  );
}
