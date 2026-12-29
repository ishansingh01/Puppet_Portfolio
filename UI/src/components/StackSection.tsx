import { motion, type Variants } from 'framer-motion';
import { Database, Layout, Server, Sparkles, type LucideIcon } from 'lucide-react';
import { MobileCurvedCarousel } from './MobileCurvedCarousel';

interface Tech {
  name: string;
  note?: string; // muted sub-label
}

interface StackGroup {
  title: string;
  blurb: string;
  icon: LucideIcon;
  items: Tech[];
}

const STACK: StackGroup[] = [
  {
    title: 'Backend & Microservices',
    blurb: 'Secure, service-oriented Java backends.',
    icon: Server,
    items: [
      { name: 'Java', note: '17 / 21' },
      { name: 'Spring Boot' },
      { name: 'Spring Cloud', note: 'API Gateway, Eureka' },
      { name: 'Spring Security', note: 'JWT & OAuth2' },
      { name: 'Hibernate / Spring Data JPA' },
      { name: 'RESTful APIs' },
    ],
  },
  {
    title: 'Generative AI & Data',
    blurb: 'LLM features grounded in real data.',
    icon: Sparkles,
    items: [
      { name: 'Spring AI' },
      { name: 'RAG · pgvector', note: 'RAG Code Indexing' },
      { name: 'OpenAI / Groq APIs' },
      { name: 'Ollama', note: 'Local LLMs' },
      { name: 'Server-Sent Events', note: 'SSE' },
    ],
  },
  {
    title: 'Databases, Messaging & Infra',
    blurb: 'Storage, events and fault tolerance.',
    icon: Database,
    items: [
      { name: 'PostgreSQL' },
      { name: 'MySQL' },
      { name: 'Redis' },
      { name: 'Apache Kafka' },
      { name: 'Resilience4j' },
      { name: 'Docker' },
    ],
  },
  {
    title: 'Frontend & Engineering Tools',
    blurb: 'Interfaces, builds and load testing.',
    icon: Layout,
    items: [
      { name: 'React' },
      { name: 'JavaScript' },
      { name: 'Tailwind CSS' },
      { name: 'Maven' },
      { name: 'Postman' },
      { name: 'Apache JMeter', note: 'Concurrency Benchmarking' },
      { name: 'Git / GitHub' },
    ],
  },
];

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export function StackSection() {
  return (
    <section id="stack" className="relative z-[1] scroll-mt-4 bg-transparent">
      <div className="relative mx-auto max-w-7xl px-6 pb-10 pt-4 md:px-12 md:pb-12">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.6 }}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="text-sm font-medium tracking-wide text-[#A3A3B2]">Toolbox</p>
            <h2 className="mt-2 text-3xl font-normal leading-[1.15] tracking-tight text-white md:text-4xl">Stack</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A3A3B2]">
            The tools I reach for to take a system from schema to production, grouped by where they sit.
          </p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-8 hidden gap-4 md:grid md:grid-cols-2"
        >
          {STACK.map((group) => (
            <StackCard key={group.title} group={group} />
          ))}
        </motion.div>

        {/* Mobile: 3D curved carousel */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-6 md:hidden"
        >
          <MobileCurvedCarousel
            label="Tech stack"
            items={STACK.map((group) => (
              <StackCard key={group.title} group={group} compact />
            ))}
          />
        </motion.div>
      </div>
    </section>
  );
}

function StackCard({ group, compact = false }: { group: StackGroup; compact?: boolean }) {
  const Icon = group.icon;
  return (
    <motion.article
      variants={compact ? undefined : fadeUp}
      className={`group relative overflow-hidden rounded-3xl border border-white/10 transition-[border-color,box-shadow] duration-500 ${
        compact
          ? 'h-full bg-[#0B0D16]/80 p-4'
          : 'bg-white/[0.03] p-6 backdrop-blur-md hover:border-blue-400/30 hover:shadow-[0_0_28px_rgba(59,130,246,0.12)] md:p-7'
      }`}
    >
      {/* Corner glow that brightens on hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.16),transparent_70%)] opacity-50 transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className={`relative flex items-start ${compact ? 'gap-3' : 'gap-4'}`}>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className={`${compact ? 'text-base leading-snug' : 'text-lg'} font-medium tracking-tight text-white`}>{group.title}</h3>
            <span className="font-mono text-[11px] tabular-nums text-neutral-500">
              {String(group.items.length).padStart(2, '0')}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#A3A3B2]">{group.blurb}</p>
        </div>
      </div>

      <ul className={`relative flex flex-wrap ${compact ? 'mt-4 gap-1.5' : 'mt-5 gap-2'}`}>
        {group.items.map((t) => (
          <li
            key={t.name}
            className={`inline-flex max-w-full flex-wrap items-center gap-x-1.5 rounded-full border border-white/15 bg-white/5 font-medium text-neutral-200 transition-colors hover:border-blue-400/30 ${
              compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
            }`}
          >
            <span className="whitespace-nowrap">{t.name}</span>
            {t.note && (
              <span className="whitespace-nowrap">
                <span aria-hidden className="mr-1.5 text-neutral-600">
                  ·
                </span>
                <span className="font-normal text-blue-300/70">{t.note}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </motion.article>
  );
}
