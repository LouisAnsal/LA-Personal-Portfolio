import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { StationMeta } from '../data/portfolio';

interface StationBriefingProps {
  station: StationMeta;
  hidden: boolean;
  onExplore: () => void;
}

export function StationBriefing({
  station,
  hidden,
  onExplore,
}: StationBriefingProps) {
  const isRight = station.cardSide === 'right';

  return (
    <>
      {/* Smooth bottom dark tint beneath the text area for high contrast readability */}
      {!hidden && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[18] h-76 sm:h-84"
          style={{
            background:
              'linear-gradient(to top, rgba(3, 4, 10, 0.94) 0%, rgba(3, 4, 10, 0.72) 48%, rgba(3, 4, 10, 0.28) 78%, rgba(3, 4, 10, 0) 100%)',
          }}
        />
      )}

      <AnimatePresence mode="wait">
        {!hidden && (
          <motion.section
            key={station.id}
            initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none fixed bottom-8 z-20 flex max-w-lg flex-col sm:bottom-11 ${
              isRight
                ? 'right-6 items-end text-right sm:right-10'
                : 'left-6 items-start text-left sm:left-10'
            }`}
          >
            {/* Minimal station index line */}
            <div
              className={`mb-3 flex items-center gap-3 text-[11px] font-normal tracking-[0.06em] ${
                isRight ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <span className="chrome-text font-medium">{station.code}</span>
              <span className="h-[1px] w-8 bg-white/25" />
              <span className="text-zinc-300">{station.eyebrow}</span>
            </div>

            {/* Main Title in Plus Jakarta Sans */}
            <h1 className="font-title text-5xl font-normal leading-[1.03] tracking-[-0.03em] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.8)] sm:text-6xl lg:text-[68px]">
              {station.name}
            </h1>

            {/* Very short description */}
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-zinc-300 drop-shadow-[0_1px_10px_rgba(0,0,0,0.85)] sm:max-w-sm sm:text-sm">
              {station.shortDescription}
            </p>

            {/* Rectangular Explore more button with top-right arrow */}
            <button
              type="button"
              onClick={onExplore}
              className="pointer-events-auto group mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/22 bg-black/45 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-md transition duration-200 hover:border-white/50 hover:bg-white/[0.14]"
              style={{
                boxShadow: '0 8px 24px -10px rgba(0, 0, 0, 0.8)',
              }}
            >
              <span>Explore more</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-300 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
            </button>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
