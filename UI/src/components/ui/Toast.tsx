import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { createPortal } from 'react-dom';

export interface ToastState {
  kind: 'success' | 'error';
  title: string;
  body: string;
}

/** Glassmorphic toast pinned to the bottom of the viewport (portaled above all sections). */
export function Toast({ toast, onClose }: { toast: ToastState | null; onClose: () => void }) {
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border bg-[#0B0D16]/85 p-4 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl ${
              toast.kind === 'success' ? 'border-blue-400/30' : 'border-red-500/30'
            }`}
          >
            {toast.kind === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-300" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-white">{toast.title}</p>
              <p className="mt-0.5 text-sm text-[#A3A3B2]">{toast.body}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss notification"
              className="rounded-full p-1 text-neutral-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
