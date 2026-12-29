import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Tailwind max-width class for the panel. */
  maxWidth?: string;
}

/** Lock page scroll while open, compensating for the scrollbar to avoid layout shift. */
function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [active]);
}

/**
 * Centered glassmorphic dialog. Rendered into <body> via a portal so it sits
 * above every section regardless of their stacking contexts.
 */
export function Modal({ open, onClose, title, description, children, maxWidth = 'max-w-2xl' }: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  // Keep the latest onClose without re-running the open/close effect: callers often pass an inline
  // arrow, and the parent may re-render constantly (e.g. the hero's mouse-tracking tilt).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useBodyScrollLock(open);

  // Escape to close + simple focus trap; restore focus to the trigger on close.
  useEffect(() => {
    if (!open) return;
    restoreFocus.current = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => {
      // Prefer the first text field; fall back to any focusable control.
      const panel = panelRef.current;
      const target =
        panel?.querySelector<HTMLElement>('input:not([type="file"]):not([type="hidden"]), textarea') ??
        panel?.querySelector<HTMLElement>('button, a[href], [tabindex="0"]');
      target?.focus();
    }, 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([type="file"]), textarea, [tabindex="0"]',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      // preventScroll: don't yank the page back to the trigger (e.g. after "go to contact").
      restoreFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.18, delay: 0.04 } }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => {
            // Only a press that starts on the backdrop itself closes the modal.
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto overscroll-contain rounded-3xl border border-white/10 bg-[#0B0D16]/90 p-6 shadow-[0_40px_120px_-30px_rgba(30,64,175,0.35)] backdrop-blur-xl md:p-8`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-neutral-300 transition hover:border-blue-400/40 hover:bg-white/10 hover:text-white md:right-5 md:top-5"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-6 pr-12">
              <h2 id={titleId} className="text-2xl font-normal tracking-tight text-white">
                {title}
              </h2>
              {description && <p className="mt-1.5 text-sm text-neutral-400">{description}</p>}
            </div>

            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
