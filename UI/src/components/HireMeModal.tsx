import { motion } from 'framer-motion';
import { ArrowRight, Download } from 'lucide-react';
import type { ReactNode } from 'react';
import { GitHubIcon, LinkedInIcon } from './contact/BrandIcons';
import { CONTACT } from './contact/contactConfig';
import { Modal } from './ui/Modal';

interface HireMeModalProps {
  open: boolean;
  onClose: () => void;
}

const HIGHLIGHTS = ['Spring Boot microservices', 'High-concurrency systems', 'GenAI / RAG integrations'];

export function HireMeModal({ open, onClose }: HireMeModalProps) {
  const goToContact = () => {
    onClose();
    // Wait a frame so the scroll lock is released before scrolling.
    requestAnimationFrame(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', '/#contact');
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Let’s work together" maxWidth="max-w-xl">
      <div className="-mt-2 flex flex-col gap-6">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-200">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Open to Backend / Java Full-Stack Roles &amp; Freelance Builds
        </span>

        <p className="text-[15px] leading-relaxed text-neutral-300">
          I design and ship backend systems that stay correct under load: Spring Boot microservices,
          high-concurrency transaction flows, and practical GenAI / RAG features wired into real products.
        </p>

        <ul className="flex flex-wrap gap-2" aria-label="What I bring">
          {HIGHLIGHTS.map((h) => (
            <li
              key={h}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-neutral-300"
            >
              {h}
            </li>
          ))}
        </ul>

        <div className="grid gap-3 sm:grid-cols-2">
          <ActionLink href={CONTACT.links.resume} primary icon={<Download className="h-4 w-4" />}>
            Download Resume
          </ActionLink>
          <motion.button
            type="button"
            onClick={goToContact}
            whileTap={{ scale: 0.98 }}
            className="group inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-neutral-100 transition hover:border-blue-400/40 hover:bg-white/10"
          >
            Go to Contact Form
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </motion.button>
          <ActionLink href={CONTACT.links.linkedin} icon={<LinkedInIcon />}>
            LinkedIn
          </ActionLink>
          <ActionLink href={CONTACT.links.github} icon={<GitHubIcon />}>
            GitHub
          </ActionLink>
        </div>
      </div>
    </Modal>
  );
}

function ActionLink({
  href,
  icon,
  primary,
  children,
}: {
  href: string;
  icon: ReactNode;
  primary?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={
        primary
          ? 'inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-neutral-200'
          : 'inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-neutral-100 transition hover:border-blue-400/40 hover:bg-white/10'
      }
    >
      {icon}
      {children}
    </a>
  );
}
