import { motion, type Variants } from 'framer-motion';
import { PenLine } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FeedbackWall } from './feedback/FeedbackWall';
import { ReviewForm } from './feedback/ReviewForm';
import { Modal } from './ui/Modal';
import { Toast, type ToastState } from './ui/Toast';
import { useReviews } from './feedback/useReviews';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay },
  }),
};

export function FeedbackSection() {
  const { reviews, newIds, addReview, removeReview } = useReviews();
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number>();

  const showToast = useCallback((t: ToastState) => {
    window.clearTimeout(timer.current);
    setToast(t);
    timer.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const closeModal = useCallback(() => setModalOpen(false), []);

  return (
    <section id="feedback" className="relative z-[1] bg-transparent">
      {/* Ambient lighting comes from the shared page background in App.tsx. */}

      <div className="relative mx-auto max-w-7xl px-6 pb-10 pt-4 md:px-12 md:pb-12 md:pt-4">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.6 }}
          className="max-w-2xl"
        >
          <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-neutral-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]" />
            </span>
            Client Feedback &amp; Reviews
          </p>
          <h2 className="mt-4 text-3xl font-normal leading-[1.15] tracking-tight text-white sm:text-4xl md:text-5xl">
            Worked together? Leave a review.
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-neutral-400">
            A few honest lines about the experience, the technical execution and the collaboration help
            future clients more than any case study.
          </p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          custom={0.15}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-8 lg:mt-10"
        >
          <FeedbackWall
            reviews={reviews}
            newIds={newIds}
            onRemove={removeReview}
            action={
              <motion.button
                type="button"
                onClick={() => setModalOpen(true)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                aria-haspopup="dialog"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black shadow-[0_0_24px_rgba(59,130,246,0.18)] transition-colors hover:bg-neutral-200"
              >
                <PenLine className="h-4 w-4" />
                Write a Review
              </motion.button>
            }
          />
        </motion.div>
      </div>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Leave a Review"
        description="Share how the project went. It appears at the top of the wall right away."
      >
        <ReviewForm
          onSubmitted={(review) => {
            addReview(review);
            setModalOpen(false);
            showToast({ kind: 'success', title: 'Thanks! Your review has been added.', body: 'It’s now at the top of the wall.' });
          }}
          onError={() =>
            showToast({
              kind: 'error',
              title: 'Couldn’t post that',
              body: 'Something went wrong. Please try again in a moment.',
            })
          }
        />
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </section>
  );
}
