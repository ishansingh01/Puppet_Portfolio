import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import type { PointerEvent } from 'react';
import type { Project } from './projectsData';
import { ProjectVisual } from './ProjectVisual';

interface ProjectCardProps {
  project: Project;
  isActive: boolean;
}

const tiltSpring = { stiffness: 200, damping: 20, mass: 0.5 };

export function ProjectCard({ project, isActive }: ProjectCardProps) {
  const reduceMotion = useReducedMotion();

  // Pointer position normalised to -0.5..0.5, driving a subtle 3D tilt.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [4, -4]), tiltSpring);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-5, 5]), tiltSpring);

  const tiltEnabled = isActive && !reduceMotion;

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!tiltEnabled || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const resetTilt = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <motion.article
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={{
        rotateX: tiltEnabled ? rotateX : 0,
        rotateY: tiltEnabled ? rotateY : 0,
        transformPerspective: 1200,
      }}
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-white/[0.03] p-3 backdrop-blur-md transition-[border-color,box-shadow] duration-500 sm:p-4 ${
        isActive
          ? 'border-red-500/40 shadow-[0_0_30px_rgba(220,38,38,0.15),0_30px_80px_-30px_rgba(37,99,235,0.35)] hover:shadow-[0_0_36px_rgba(220,38,38,0.2),0_30px_90px_-25px_rgba(59,130,246,0.4)]'
          : 'border-white/[0.08]'
      }`}
    >
      {/* 1. Visual preview */}
      <div className="relative aspect-video w-full sm:aspect-[16/7] overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0A0B12]">
        <div
          className={`absolute inset-0 transition-transform duration-700 ease-out ${
            isActive ? 'group-hover:scale-[1.04]' : ''
          }`}
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_15%,rgba(127,29,29,0.32),transparent_60%),radial-gradient(ellipse_at_85%_90%,rgba(30,64,175,0.30),transparent_60%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px]" />
          <ProjectVisual kind={project.visual} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[11px] font-medium tracking-wide text-neutral-300 backdrop-blur-md sm:left-4 sm:top-4">
          {project.category}
        </span>
      </div>

      {/* 2. Header & summary */}
      <div className="flex flex-1 flex-col px-2 pb-1 pt-4 sm:px-3">
        <h3 className="font-heading text-xl font-semibold leading-tight tracking-tight text-white sm:text-2xl">
          {project.title}
        </h3>
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-[#A3A3B2] sm:line-clamp-2">
          {project.summary}
        </p>

        {/* 3. Tech stack */}
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Tech stack">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-neutral-300"
            >
              {tech}
            </li>
          ))}
        </ul>

        {/* 4. Actions */}
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
          <a
            href={project.codeUrl}
            target="_blank"
            rel="noreferrer"
            tabIndex={isActive ? 0 : -1}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-neutral-200 backdrop-blur-md transition hover:border-white/40 hover:bg-white/10 hover:text-white active:scale-[0.98]"
          >
            <GitHubIcon />
            View Code
            {!project.primaryAction && <ArrowUpRight />}
          </a>
          {project.primaryAction && (
            <a
              href={project.primaryAction.url}
              tabIndex={isActive ? 0 : -1}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
            >
              {project.primaryAction.label}
              <ArrowUpRight />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function GitHubIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-1.97c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function ArrowUpRight() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}
