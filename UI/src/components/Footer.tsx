const LINKS = [
  { href: '/#projects', label: 'Projects' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#stack', label: 'Stack' },
];

export function Footer() {
  return (
    <footer className="relative z-[1] mx-auto max-w-7xl px-6 md:px-12">
      <div className="flex flex-col gap-4 border-t border-white/10 py-8 text-sm text-[#A3A3B2] sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Ishan Singh. Built with React &amp; Tailwind.</p>
        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2" aria-label="Footer">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-white">
              {l.label}
            </a>
          ))}
          <a href="/#top" className="text-white/80 transition-colors hover:text-white">
            Back to top ↑
          </a>
        </nav>
      </div>
    </footer>
  );
}
