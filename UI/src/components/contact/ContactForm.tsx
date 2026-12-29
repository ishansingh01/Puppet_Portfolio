import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useState, type FormEvent, type ReactElement } from 'react';
import { CONTACT } from './contactConfig';
import { submitContact } from './submitContact';

const TOPICS = [
  { id: 'hiring', emoji: '💼', label: 'Hiring / Role' },
  { id: 'project', emoji: '🚀', label: 'Project Inquiry' },
  { id: 'collab', emoji: '🤝', label: 'Collaboration' },
  { id: 'hello', emoji: '👋', label: 'Say Hello' },
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const labelClass = 'text-xs font-medium uppercase tracking-[0.14em] text-[#A3A3B2]';
const inputClass =
  'w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-neutral-500 transition focus:border-blue-400/60 focus:bg-white/[0.05] focus:outline-none';

type Field = 'name' | 'email' | 'message';
type Errors = Partial<Record<Field, string>>;

export function ContactForm() {
  const [topic, setTopic] = useState<string | null>(null);
  const [values, setValues] = useState<Record<Field, string>>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const set = (field: Field, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!values.name.trim()) e.name = 'Please tell me your name.';
    if (!values.email.trim()) e.email = 'I need an email to reply to.';
    else if (!EMAIL_RE.test(values.email.trim())) e.email = 'That email doesn’t look right.';
    if (values.message.trim().length < 10) e.message = 'Add a little more detail (10+ characters).';
    return e;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setStatus('sending');
    try {
      await submitContact({
        topic: TOPICS.find((t) => t.id === topic)?.label ?? null,
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      });
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  const reset = () => {
    setTopic(null);
    setValues({ name: '', email: '', message: '' });
    setErrors({});
    setStatus('idle');
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition-[border-color,box-shadow] duration-500 hover:border-blue-400/25 hover:shadow-[0_0_24px_rgba(59,130,246,0.12)] md:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'sent' ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="flex min-h-[460px] flex-col items-center justify-center text-center"
            role="status"
          >
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.1 }}
              className="flex h-16 w-16 items-center justify-center rounded-full border border-blue-400/30 bg-blue-500/10 shadow-[0_0_40px_rgba(59,130,246,0.25)]"
            >
              <CheckCircle2 className="h-8 w-8 text-blue-300" />
            </motion.div>
            <h3 className="mt-6 text-2xl font-normal tracking-tight text-white">
              Message received — I’ll get back to you soon.
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#A3A3B2]">
              Usually within a day or two. A reply will come to {values.email.trim()}.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-8 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-neutral-200 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            noValidate
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-6"
          >
            <fieldset>
              <legend className={`${labelClass} mb-3`}>
                Topic <span className="normal-case tracking-normal text-neutral-500">(optional)</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((t) => {
                  const active = topic === t.id;
                  return (
                    <motion.button
                      key={t.id}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      aria-pressed={active}
                      onClick={() => setTopic(active ? null : t.id)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium transition sm:text-[13px] ${
                        active
                          ? 'border-blue-400/40 bg-blue-500/15 text-blue-100 shadow-[0_0_20px_rgba(59,130,246,0.18)]'
                          : 'border-white/15 bg-white/5 text-neutral-300 hover:border-white/35 hover:text-white'
                      }`}
                    >
                      <span className="mr-1.5" aria-hidden>
                        {t.emoji}
                      </span>
                      {t.label}
                    </motion.button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Name"
                error={errors.name}
                input={
                  <input
                    className={`${inputClass} ${errors.name ? 'border-red-500/60' : ''}`}
                    value={values.name}
                    onChange={(e) => set('name', e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    required
                    maxLength={80}
                    aria-invalid={!!errors.name}
                  />
                }
              />
              <TextField
                label="Email"
                error={errors.email}
                input={
                  <input
                    type="email"
                    className={`${inputClass} ${errors.email ? 'border-red-500/60' : ''}`}
                    value={values.email}
                    onChange={(e) => set('email', e.target.value)}
                    placeholder="you@company.com"
                    autoComplete="email"
                    required
                    maxLength={120}
                    aria-invalid={!!errors.email}
                  />
                }
              />
            </div>

            <TextField
              label="Message"
              error={errors.message}
              input={
                <textarea
                  rows={5}
                  className={`${inputClass} resize-none leading-relaxed ${errors.message ? 'border-red-500/60' : ''}`}
                  value={values.message}
                  onChange={(e) => set('message', e.target.value)}
                  placeholder="Tell me about the role, the project, or the idea…"
                  required
                  maxLength={2000}
                  aria-invalid={!!errors.message}
                />
              }
            />

            <AnimatePresence>
              {status === 'error' && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Couldn’t send that. Please try again, or email me at{' '}
                    <a href={`mailto:${CONTACT.email}`} className="underline underline-offset-2">
                      {CONTACT.email}
                    </a>
                    .
                  </span>
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={status === 'sending'}
              whileTap={status === 'sending' ? undefined : { scale: 0.98 }}
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-neutral-200 disabled:cursor-wait disabled:opacity-80"
            >
              {status === 'sending' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : (
                <>
                  Send Message
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function TextField({ label, error, input }: { label: string; error?: string; input: ReactElement }) {
  return (
    <label className="flex flex-col gap-2">
      <span className={labelClass}>
        {label} <span className="text-rose-400">*</span>
      </span>
      {input}
      <AnimatePresence>
        {error && (
          <motion.span
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-rose-400"
          >
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}
