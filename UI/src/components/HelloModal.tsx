import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { GitHubIcon, LinkedInIcon } from './contact/BrandIcons';
import { CONTACT } from './contact/contactConfig';
import { submitContact } from './contact/submitContact';
import { Modal } from './ui/Modal';
import { Toast, type ToastState } from './ui/Toast';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const AUTO_CLOSE_MS = 1500;

const inputClass =
  'w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 transition focus:border-blue-400/60 focus:bg-white/[0.05] focus:outline-none';

interface HelloModalProps {
  open: boolean;
  onClose: () => void;
}

/** Quick-connect modal: a lighter alternative to the full Contact form, same delivery pipeline. */
export function HelloModal({ open, onClose }: HelloModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [toast, setToast] = useState<ToastState | null>(null);
  const closeTimer = useRef<number>();
  const toastTimer = useRef<number>();

  // Fresh form each time the modal opens.
  useEffect(() => {
    if (!open) return;
    setName('');
    setEmail('');
    setMessage('');
    setEmailError(null);
    setStatus('idle');
  }, [open]);

  useEffect(
    () => () => {
      window.clearTimeout(closeTimer.current);
      window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending' || status === 'sent') return;
    const trimmed = email.trim();
    if (!trimmed) return setEmailError('I need an email to reply to.');
    if (!EMAIL_RE.test(trimmed)) return setEmailError('That email doesn’t look right.');
    setEmailError(null);

    setStatus('sending');
    try {
      await submitContact({
        topic: 'Quick hello',
        name: name.trim() || 'Anonymous',
        email: trimmed,
        message: message.trim() || '(no message — just saying hello)',
      });
      setStatus('sent');
      setToast({ kind: 'success', title: 'Message sent!', body: 'I’ll get back to you soon.' });
      window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(null), 4000);
      closeTimer.current = window.setTimeout(onClose, AUTO_CLOSE_MS);
    } catch {
      setStatus('error');
    }
  };

  const handleClose = () => {
    window.clearTimeout(closeTimer.current);
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title="Say hello 👋"
        description="Drop a quick note, question, or just connect."
        maxWidth="max-w-md"
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === 'sent' ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center py-8 text-center"
              role="status"
            >
              <motion.span
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                className="flex h-14 w-14 items-center justify-center rounded-full border border-blue-400/30 bg-blue-500/10 shadow-[0_0_36px_rgba(59,130,246,0.25)]"
              >
                <CheckCircle2 className="h-7 w-7 text-blue-300" />
              </motion.span>
              <p className="mt-4 text-lg text-white">Message sent!</p>
              <p className="mt-1 text-sm text-neutral-400">I’ll get back to you soon.</p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              noValidate
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-4"
            >
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-neutral-400">
                  Name <span className="text-neutral-600">(optional)</span>
                </span>
                <input
                  className={inputClass}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  maxLength={80}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-neutral-400">
                  Email <span className="text-rose-400">*</span>
                </span>
                <input
                  type="email"
                  className={`${inputClass} ${emailError ? 'border-red-500/60' : ''}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                  maxLength={120}
                  aria-invalid={!!emailError}
                />
                {emailError && (
                  <span role="alert" className="text-xs text-rose-400">
                    {emailError}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-neutral-400">Message</span>
                <textarea
                  rows={3}
                  className={`${inputClass} resize-none leading-relaxed`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Hey Ishan, ..."
                  maxLength={1000}
                />
              </label>

              {status === 'error' && (
                <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Couldn’t send that. Try again, or use one of the links below.
                </p>
              )}

              <motion.button
                type="submit"
                disabled={status === 'sending'}
                whileTap={status === 'sending' ? undefined : { scale: 0.98 }}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-neutral-200 disabled:cursor-wait disabled:opacity-80"
              >
                {status === 'sending' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send <Send className="h-4 w-4" />
                  </>
                )}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* 1-click alternatives */}
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
          <span className="text-xs text-neutral-500">Prefer a quick ping?</span>
          <div className="flex items-center gap-2">
            <QuickLink href={CONTACT.links.linkedin} label="LinkedIn" external>
              <LinkedInIcon />
            </QuickLink>
            <QuickLink href={CONTACT.links.github} label="GitHub" external>
              <GitHubIcon />
            </QuickLink>
            <QuickLink href={`mailto:${CONTACT.email}`} label={`Email ${CONTACT.email}`}>
              <Mail className="h-4 w-4" />
            </QuickLink>
          </div>
        </div>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}

function QuickLink({ href, label, external, children }: { href: string; label: string; external?: boolean; children: ReactNode }) {
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-neutral-300 transition hover:border-blue-400/40 hover:bg-white/10 hover:text-white hover:shadow-[0_0_16px_rgba(59,130,246,0.18)]"
    >
      {children}
    </a>
  );
}
