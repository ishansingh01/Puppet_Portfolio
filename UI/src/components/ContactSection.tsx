import { motion, type Variants } from 'framer-motion';
import { Check, Copy, FileText, MapPin } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from './contact/BrandIcons';
import { ContactForm } from './contact/ContactForm';
import { CONTACT } from './contact/contactConfig';

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

export function ContactSection() {
  return (
    <section id="contact" className="relative z-[1] scroll-mt-4 bg-transparent">
      {/* Ambient lighting comes from the shared page background in App.tsx. */}

      <div className="relative mx-auto grid max-w-7xl items-start gap-12 px-6 pb-12 pt-4 md:px-12 md:pb-16 md:pt-4 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        {/* Left: info & quick actions */}
        <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
          <motion.p
            variants={fadeUp}
            className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#A3A3B2]"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            </span>
            Get in touch
            <span className="hidden normal-case tracking-normal text-neutral-500 sm:inline">
              · Open to opportunities &amp; collaborations
            </span>
          </motion.p>

          <motion.h2
            variants={fadeUp}
            className="mt-5 text-4xl font-normal leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl"
          >
            Let’s build something remarkable.
          </motion.h2>

          <motion.p variants={fadeUp} className="mt-5 max-w-md text-sm leading-relaxed text-[#A3A3B2] sm:text-base">
            Recruiters, founders and fellow builders: whether it’s a Java / Spring Boot backend role, a full-stack
            position or a project idea, my inbox is open.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8">
            <EmailCopyPill />
          </motion.div>

          <motion.div variants={fadeUp} className="mt-6 flex flex-wrap gap-3">
            <SocialLink href={CONTACT.links.github} label="GitHub" icon={<GitHubIcon />} />
            <SocialLink href={CONTACT.links.linkedin} label="LinkedIn" icon={<LinkedInIcon />} />
            <SocialLink href={CONTACT.links.leetcode} label="LeetCode" icon={<LeetCodeIcon />} />
            <SocialLink href={CONTACT.links.resume} label="Resume" icon={<FileText className="h-4 w-4" />} />
          </motion.div>

          <motion.p variants={fadeUp} className="mt-8 flex items-center gap-2 text-sm text-[#A3A3B2]">
            <MapPin className="h-4 w-4 text-neutral-500" />
            {CONTACT.location} <span className="text-neutral-600">•</span> {CONTACT.timezone}
          </motion.p>
        </motion.div>

        {/* Right: form */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        >
          <ContactForm />
        </motion.div>
      </div>
    </section>
  );
}

function EmailCopyPill() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
    } catch {
      // Clipboard blocked (insecure context / permissions): fall back to mail client.
      window.location.href = `mailto:${CONTACT.email}`;
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy email address ${CONTACT.email}`}
      className="group inline-flex max-w-full items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] py-2 pl-5 pr-2 text-sm text-white backdrop-blur-md transition hover:border-blue-400/40 hover:shadow-[0_0_20px_rgba(59,130,246,0.14)] active:scale-[0.98] sm:text-base"
    >
      <span className="truncate">{CONTACT.email}</span>
      <span
        className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
          copied ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-neutral-300 group-hover:text-white'
        }`}
        aria-live="polite"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? 'Copied!' : 'Copy'}
      </span>
    </button>
  );
}

function SocialLink({ href, label, icon }: { href: string; label: string; icon: ReactNode }) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-neutral-200 backdrop-blur-md transition hover:border-blue-400/40 hover:bg-white/10 hover:text-white hover:shadow-[0_0_18px_rgba(59,130,246,0.14)]"
    >
      {icon}
      {label}
    </a>
  );
}
