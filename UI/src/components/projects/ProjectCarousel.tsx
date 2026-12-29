import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ProjectCard } from './ProjectCard';
import type { Project } from './projectsData';

const spring = { type: 'spring', stiffness: 220, damping: 26 } as const;

interface Layout {
  cardW: number;
  /** Distance from the centre to the first flanking card's centre. */
  spread: number;
  /** Extra distance per card beyond the first flanker. */
  farStep: number;
  rotate: number; // deg at |diff| = 1
  depth: number; // px pushed back at |diff| = 1
  nudge: number; // extra outward x at |diff| = 1
  sideScale: number;
  activeScale: number;
}

/** Desktop: centre card + two curved flankers. Mobile: one card with gently curved peeking edges. */
function getLayout(w: number): Layout {
  if (w < 768) {
    const cardW = Math.min(w - 56, 520);
    return { cardW, spread: cardW * 0.86, farStep: cardW * 0.5, rotate: 24, depth: 60, nudge: 12, sideScale: 0.9, activeScale: 1 };
  }
  const cardW = Math.min(620, w * 0.5);
  return { cardW, spread: cardW * 0.8, farStep: cardW * 0.45, rotate: 32, depth: 90, nudge: 40, sideScale: 0.88, activeScale: 1.05 };
}

export function ProjectCarousel({ projects }: { projects: Project[] }) {
  const count = projects.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageW, setStageW] = useState(0);
  const [index, setIndex] = useState(0);
  const pos = useMotionValue(0); // fractional active index
  const panStart = useRef(0);
  const panned = useRef(false);
  const inView = useInView(stageRef, { amount: 0.4 });

  const layout = getLayout(stageW);
  const stepPx = Math.max(1, layout.spread); // px of drag that moves one card

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setStageW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keep the counter/dots in step with the position, including mid-drag.
  useMotionValueEvent(pos, 'change', (v) => {
    const i = Math.max(0, Math.min(count - 1, Math.round(v)));
    setIndex((prev) => (prev === i ? prev : i));
  });

  const goTo = (i: number) => animate(pos, Math.max(0, Math.min(count - 1, i)), spring);

  // Arrow keys while the carousel is on screen (ignored while typing or when a modal is open).
  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('[role="dialog"]')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const cur = Math.round(pos.get());
        animate(pos, Math.max(0, Math.min(count - 1, cur + (e.key === 'ArrowRight' ? 1 : -1))), spring);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inView, count, pos]);

  // Drag / swipe via a pan gesture (not drag), so touch-action: pan-y keeps vertical scrolling free.
  const onPanStart = () => {
    pos.stop();
    panStart.current = pos.get();
    panned.current = false;
  };
  const onPan = (_: PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 6) panned.current = true;
    let next = panStart.current - info.offset.x / stepPx;
    if (next < 0) next *= 0.3; // rubber-band at the ends
    if (next > count - 1) next = count - 1 + (next - (count - 1)) * 0.3;
    pos.set(next);
  };
  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    const projected = pos.get() - (info.velocity.x / stepPx) * 0.2;
    const from = Math.round(panStart.current);
    goTo(Math.max(from - 1, Math.min(from + 1, Math.round(projected))));
  };

  const progress = count > 1 ? index / (count - 1) : 1;

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Projects" className="relative">
      {/* 3D stage */}
      <motion.div
        ref={stageRef}
        onPanStart={onPanStart}
        onPan={onPan}
        onPanEnd={onPanEnd}
        onClickCapture={(e) => {
          // A drag should never also trigger a link or card click on release.
          if (panned.current) {
            e.preventDefault();
            e.stopPropagation();
            panned.current = false;
          }
        }}
        className="relative grid cursor-grab select-none py-8 active:cursor-grabbing"
        style={{
          perspective: 1200,
          transformStyle: 'preserve-3d',
          touchAction: 'pan-y',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
        }}
      >
        {stageW > 0 &&
          projects.map((project, i) => (
            <CurvedSlide
              key={project.id}
              i={i}
              count={count}
              pos={pos}
              layout={layout}
              active={i === index}
              onSelect={() => goTo(i)}
              label={`${i + 1} of ${count}: ${project.title}`}
            >
              <ProjectCard project={project} isActive={i === index} />
            </CurvedSlide>
          ))}
      </motion.div>

      {/* Controls */}
      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md">
          <span className="font-mono text-xs tabular-nums text-[#A3A3B2]">
            <span className="text-white">{String(index + 1).padStart(2, '0')}</span> / {String(count).padStart(2, '0')}
          </span>
          <div className="relative hidden h-0.5 w-24 overflow-hidden rounded-full bg-white/10 sm:block" aria-hidden>
            <motion.span
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-rose-500 to-blue-400"
              initial={false}
              animate={{ width: `${Math.max(progress, 0.04) * 100}%` }}
              transition={spring}
            />
          </div>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose project">
            {projects.map((p, i) => (
              <button
                key={p.id}
                role="tab"
                aria-selected={i === index}
                aria-label={`Show ${p.title}`}
                onClick={() => goTo(i)}
                className="flex h-5 items-center"
              >
                <motion.span
                  className="block h-1.5 rounded-full"
                  initial={false}
                  animate={{
                    width: i === index ? 14 : 6,
                    backgroundColor: i === index ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.25)',
                  }}
                  transition={spring}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <NavButton direction="prev" disabled={index === 0} onClick={() => goTo(index - 1)} />
          <NavButton direction="next" disabled={index === count - 1} onClick={() => goTo(index + 1)} />
        </div>
      </div>
    </div>
  );
}

interface CurvedSlideProps {
  i: number;
  count: number;
  pos: MotionValue<number>;
  layout: Layout;
  active: boolean;
  onSelect: () => void;
  label: string;
  children: ReactNode;
}

function CurvedSlide({ i, count, pos, layout, active, onSelect, label, children }: CurvedSlideProps) {
  const { cardW, spread, farStep, rotate, depth, nudge, sideScale, activeScale } = layout;

  // diff = index - activeIndex (fractional while sliding).
  const diff = useTransform(pos, (p) => i - p);
  const x = useTransform(diff, (d) => {
    const a = Math.abs(d);
    return Math.sign(d) * (Math.min(a, 1) * (spread + nudge) + Math.max(0, a - 1) * farStep);
  });
  // Concave arc: left cards rotateY(+), right cards rotateY(-), both receding.
  const rotateY = useTransform(diff, (d) => -Math.max(-1.3, Math.min(1.3, d)) * rotate);
  const z = useTransform(diff, (d) => 20 - Math.min(Math.abs(d), 1.4) * (depth + 20));
  const scale = useTransform(diff, (d) => activeScale - Math.min(Math.abs(d), 1) * (activeScale - sideScale));
  const opacity = useTransform(diff, (d) => {
    const a = Math.abs(d);
    return a <= 1 ? 1 - a * 0.45 : Math.max(0, 0.55 - (a - 1) * 0.9);
  });
  const shade = useTransform(diff, (d) => Math.min(Math.abs(d), 1) * 0.35); // depth-of-field darkening
  const zIndex = useTransform(diff, (d) => count * 10 - Math.round(Math.abs(d) * 10));

  return (
    <motion.div
      aria-roledescription="slide"
      aria-label={label}
      aria-hidden={!active}
      onClick={() => !active && onSelect()}
      className={`relative justify-self-center [grid-area:1/1] ${active ? '' : 'cursor-pointer'}`}
      style={{ width: cardW, x, z, rotateY, scale, opacity, zIndex }}
    >
      {/* Only the centre card is interactive; side cards slide into place on click. */}
      <div className={`h-full ${active ? '' : 'pointer-events-none'}`}>{children}</div>
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-3xl bg-black" style={{ opacity: shade }} />
    </motion.div>
  );
}

function NavButton({ direction, disabled, onClick }: { direction: 'prev' | 'next'; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === 'prev' ? 'Previous project' : 'Next project'}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-md transition hover:border-white/30 hover:bg-white/10 hover:shadow-[0_0_18px_rgba(59,130,246,0.25)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white/5 disabled:hover:shadow-none"
    >
      <svg className={`h-4 w-4 ${direction === 'prev' ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
      </svg>
    </button>
  );
}
