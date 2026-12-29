import { motion, type Variants } from 'framer-motion';
import { ProjectCarousel } from './ProjectCarousel';
import { projects } from './projectsData';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay },
  }),
};

export function ProjectsSection() {
  return (
    <section id="projects" className="relative z-[1] bg-transparent">
      {/* Background lighting lives on the shared page wrapper in App.tsx, not here. */}
      <div className="relative mx-auto max-w-7xl overflow-hidden px-6 py-12 md:px-12 md:py-16">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.6 }}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-400">Selected work</p>
            <h2 className="mt-2 text-4xl font-bold tracking-tight text-white md:text-5xl">Projects</h2>
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-neutral-400 md:text-base">
            Backend systems built for correctness under load: retrieval pipelines, event-driven services,
            transactional ledgers and low-level concurrency.
          </p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          custom={0.15}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          className="relative mt-4"
        >
          <ProjectCarousel projects={projects} />
        </motion.div>
      </div>
    </section>
  );
}
