import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Headphones, VolumeX } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface PreloaderProps {
  visible: boolean;
  onEnter: (withSound: boolean) => void;
}

export function Preloader({ visible, onEnter }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const ready = progress >= 100;

  useEffect(() => {
    if (!visible) return;
    const start = performance.now();
    const duration = 1100;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setProgress(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, filter: 'blur(10px)' }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050509] px-6 text-center overflow-hidden"
        >
          {/* Ambient glow orbs */}
          <div className="pointer-events-none absolute -top-32 left-1/4 h-[420px] w-[420px] rounded-full bg-purple-600/20 blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-36 right-1/4 h-[380px] w-[380px] rounded-full bg-cyan-500/15 blur-[120px]" />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.12 }}
            className="mb-2 text-[11px] font-normal uppercase tracking-[0.26em] text-zinc-400"
          >
            I AM
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="font-title text-5xl font-normal tracking-[-0.03em] text-white sm:text-7xl"
          >
            {PROFILE.name}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.32 }}
            className="mt-3 text-[11px] font-normal tracking-[0.2em] text-zinc-400 uppercase"
          >
            Faith · Music · Tech · Design · Creatives
          </motion.p>

          {/* Progress bar + readout */}
          <div className="mt-8 flex w-60 flex-col items-center gap-2">
            <div className="h-[2px] w-full overflow-hidden rounded-xs bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-400 via-pink-400 to-sky-400"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[10px] font-medium tracking-[0.2em] text-zinc-500">
              {String(progress).padStart(3, '0')}%
            </span>
          </div>

          {/* Entry CTAs — Rectangular buttons with small curved corners */}
          <div className="mt-6 flex min-h-[56px] flex-col items-center">
            <AnimatePresence mode="wait">
              {ready ? (
                <motion.div
                  key="buttons"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-wrap items-center justify-center gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onEnter(true)}
                    className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg border border-white/22 bg-white/[0.08] px-5 py-2.5 text-xs font-medium text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/[0.15]"
                  >
                    <Headphones className="h-3.5 w-3.5 text-purple-200" />
                    Enter with sound
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnter(false)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/12 bg-white/[0.03] px-4 py-2.5 text-xs font-normal text-zinc-300 transition hover:border-white/30 hover:text-white"
                  >
                    <VolumeX className="h-3.5 w-3.5" />
                    Silent
                  </button>
                </motion.div>
              ) : (
                <motion.span
                  key="loading"
                  exit={{ opacity: 0 }}
                  className="text-[10px] tracking-[0.22em] text-zinc-500 uppercase"
                >
                  Loading 3D stations…
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <p className="pointer-events-none absolute bottom-6 text-[10px] tracking-[0.18em] text-zinc-600 uppercase">
            Scroll or use arrow keys to navigate stations
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
