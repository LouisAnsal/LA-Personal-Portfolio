import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';
import type { WorkItem } from '../data/portfolio';

interface VideoModalProps {
  work: WorkItem | null;
  onClose: () => void;
}

export function VideoModal({ work, onClose }: VideoModalProps) {
  useEffect(() => {
    if (!work) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [work, onClose]);

  return (
    <AnimatePresence>
      {work && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-xl sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bento-card w-full max-w-4xl overflow-hidden border-white/20 p-4 sm:p-6"
          >
            {/* Header */}
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="meta-badge text-purple-200">
                    {work.roleLabel}
                  </span>
                  <span className="text-[10px] font-medium tracking-[0.16em] text-zinc-400 uppercase">
                    {work.category} · {work.year}
                  </span>
                </div>
                <h3
                  id="video-modal-title"
                  className="font-title text-2xl font-normal tracking-[-0.025em] text-white sm:text-3xl"
                >
                  {work.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  {work.subtitle} — <span className="text-zinc-300">{work.credit}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close video player"
                className="flex h-9 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-zinc-300 transition hover:border-white/40 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 16:9 YouTube Embed */}
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${work.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                title={work.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
              <span className="text-[10px] tracking-[0.14em] uppercase">
                Ambient audio paused during playback
              </span>
              <a
                href={`https://youtu.be/${work.youtubeId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] text-purple-200 uppercase transition hover:border-white/30 hover:text-white"
              >
                Watch on YouTube
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
