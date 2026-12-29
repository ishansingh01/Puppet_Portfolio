import { motion, type Variants } from 'framer-motion';
import { MobileCurvedCarousel } from './MobileCurvedCarousel';

const STEPS = [
  {
    title: 'System Design & Architecture',
    body: 'Defining database schemas, API contracts, concurrency safeguards, and microservice boundaries before writing a line of code.',
  },
  {
    title: 'Resilient Backend & AI Wiring',
    body: 'Building secure Spring Boot services with caching, message queues, and practical GenAI/RAG pipelines that solve real bottlenecks.',
  },
  {
    title: 'Modern, Fast Interfaces',
    body: 'Pairing complex backend logic with clean, responsive React and Tailwind UIs designed for clarity.',
  },
  {
    title: 'Benchmarking & Deployment',
    body: 'Stress-testing endpoints for concurrency and latency, containerizing with Docker, and shipping reliable cloud builds.',
  },
];

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export function ProcessSection() {
  return (
    <section id="process" className="relative z-[1] scroll-mt-4 bg-transparent">
      <div className="relative mx-auto max-w-7xl px-6 pb-10 pt-4 md:px-12 md:pb-12">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.6 }}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="text-sm font-medium tracking-wide text-[#A3A3B2]">How I build</p>
            <h2 className="mt-2 text-3xl font-normal leading-[1.15] tracking-tight text-white md:text-4xl">
              Engineering Process
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A3A3B2]">
            Four stages, from the whiteboard to a benchmarked, containerized build.
          </p>
        </motion.div>

        <motion.ol
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-8 hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-4"
        >
          {STEPS.map((step, i) => (
            <motion.li
              key={step.title}
              variants={fadeUp}
              className="group relative flex flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition-[border-color,box-shadow] duration-500 hover:border-blue-400/30 hover:shadow-[0_0_28px_rgba(59,130,246,0.12)]"
            >
              <StepBody step={step} i={i} />
            </motion.li>
          ))}
        </motion.ol>

        {/* Mobile: 3D curved carousel */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-6 md:hidden"
        >
          <MobileCurvedCarousel
            label="Engineering process"
            items={STEPS.map((step, i) => (
              <div key={step.title} className="flex h-full flex-col rounded-3xl border border-white/10 bg-[#0B0D16]/80 p-5">
                <StepBody step={step} i={i} />
              </div>
            ))}
          />
        </motion.div>
      </div>
    </section>
  );
}

function StepBody({ step, i }: { step: (typeof STEPS)[number]; i: number }) {
  return (
    <>
      <span className="relative flex h-9 w-12 items-center justify-center rounded-full border border-white/15 bg-[#0B0D16] font-mono text-xs tabular-nums text-white transition-colors group-hover:border-blue-400/50 group-hover:text-blue-200">
        {String(i + 1).padStart(2, '0')}
      </span>
      <h3 className="mt-5 text-base font-medium leading-snug tracking-tight text-white">{step.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[#A3A3B2]">{step.body}</p>
    </>
  );
}
