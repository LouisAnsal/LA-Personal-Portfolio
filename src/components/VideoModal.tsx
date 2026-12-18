import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';
import type { ReelItem, WorkItem } from '../data/portfolio';

export type MediaPreview =
  | { kind: 'work'; work: WorkItem }
  | { kind: 'reel'; reel: ReelItem };

interface VideoModalProps {
  media: MediaPreview | null;
  onClose: () => void;
}

export function VideoModal({ media, onClose }: VideoModalProps) {
  useEffect(() => {
    if (!media) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [media, onClose]);

  const isReel = media?.kind === 'reel';

  return (
    <AnimatePresence>
      {media && (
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
            className={`bento-card w-full overflow-hidden border-white/20 p-4 sm:p-6 ${
              isReel ? 'max-w-md' : 'max-w-4xl'
            }`}
          >
            {/* Header */}
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="meta-badge text-purple-200">
                    {media.kind === 'work' ? media.work.roleLabel : media.reel.label}
                  </span>
                  <span className="text-[10px] font-medium tracking-[0.16em] text-zinc-400 uppercase">
                    {media.kind === 'work'
                      ? `${media.work.category} · ${media.work.year}`
                      : 'Musical Gathering · Instagram Reel'}
                  </span>
                </div>
                <h3
                  id="video-modal-title"
                  className="font-title text-2xl font-normal tracking-[-0.025em] text-white sm:text-3xl"
                >
                  {media.kind === 'work' ? media.work.title : media.reel.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  {media.kind === 'work' ? (
                    <>
                      {media.work.subtitle} —{' '}
                      <span className="text-zinc-300">{media.work.credit}</span>
                    </>
                  ) : (
                    'Music Ministry Outreach · Jesus Youth'
                  )}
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

            {/* Embed Frame: 16:9 for YouTube, 9:16 vertical for Instagram Reel */}
            {media.kind === 'work' ? (
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${media.work.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                  title={media.work.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            ) : (
              <div className="relative mx-auto h-[66vh] max-h-[600px] w-full overflow-hidden rounded-lg border border-white/10 bg-black">
                <iframe
                  src={`https://www.instagram.com/reel/${media.reel.id}/embed/`}
                  title={media.reel.title}
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            )}

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
              <span className="text-[10px] tracking-[0.14em] uppercase">
                Ambient audio paused during playback
              </span>
              <a
                href={
                  media.kind === 'work'
                    ? `https://youtu.be/${media.work.youtubeId}`
                    : media.reel.url
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] text-purple-200 uppercase transition hover:border-white/30 hover:text-white"
              >
                {media.kind === 'work' ? 'Watch on YouTube' : 'Open on Instagram'}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
