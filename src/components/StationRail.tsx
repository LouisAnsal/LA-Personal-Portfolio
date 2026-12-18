import { ChevronLeft, ChevronRight } from 'lucide-react';
import { STATIONS } from '../data/portfolio';

interface StationRailProps {
  activeIndex: number;
  progress: number;
  onSelect: (index: number) => void;
}

export function StationRail({ activeIndex, progress, onSelect }: StationRailProps) {
  const activeStation = STATIONS[activeIndex] ?? STATIONS[0];
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Desktop Right-Side Chapter List + Vertical Timeline Rail (matching ysuriadesign.co) */}
      <aside
        aria-label="Station navigation"
        className="pointer-events-none fixed top-20 right-10 z-25 hidden flex-col items-end md:flex"
      >
        {/* Stacked right-aligned station index */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          {STATIONS.map((s) => {
            const isActive = s.index === activeIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelect(s.index)}
                aria-current={isActive ? 'step' : undefined}
                className="group flex cursor-pointer items-baseline gap-2.5 py-0.5 text-right transition"
              >
                <span
                  className="text-[10px] tabular-nums transition-colors"
                  style={{
                    color: isActive ? '#c084fc' : 'rgba(161, 161, 170, 0.45)',
                  }}
                >
                  {s.code}
                </span>
                <span
                  className={`font-title text-xs tracking-[-0.01em] transition-colors ${
                    isActive
                      ? 'font-medium text-white'
                      : 'text-zinc-500/80 group-hover:text-zinc-200'
                  }`}
                >
                  {s.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Vertical timeline track with ticks & active progress marker */}
        <div className="relative mt-7 mr-1 h-36 w-[1px] bg-white/14">
          {/* Active vertical cybercore gradient fill */}
          <div
            className="absolute top-0 left-0 w-full transition-[height] duration-150"
            style={{
              height: `${clampedProgress * 100}%`,
              background: 'linear-gradient(to bottom, #c084fc, #ec4899, #38bdf8)',
              boxShadow: '0 0 10px rgba(192, 132, 252, 0.7)',
            }}
          />

          {/* Station tick marks along the vertical spine */}
          {STATIONS.map((s) => (
            <span
              key={s.id}
              className="absolute left-1/2 h-[1px] w-1.5 -translate-x-1/2 bg-white/25"
              style={{ top: `${s.t * 100}%` }}
            />
          ))}

          {/* Moving active horizontal crosshair & label */}
          <div
            className="absolute right-0 flex -translate-y-1/2 items-center gap-2.5 transition-[top] duration-150"
            style={{ top: `${clampedProgress * 100}%` }}
          >
            <span className="whitespace-nowrap pr-2 text-[10px] text-zinc-400">
              {activeStation.code} {activeStation.name}
            </span>
            <span
              className="h-[1.5px] w-2.5 translate-x-[4.5px] bg-gradient-to-r from-purple-400 to-sky-400"
            />
          </div>
        </div>
      </aside>

      {/* Mobile compact rectangular step controls (top-left sub-bar so bottom title stays clean) */}
      <nav
        aria-label="Mobile station controls"
        className="pointer-events-auto fixed top-16 right-6 z-25 flex items-center gap-1 md:hidden"
      >
        <button
          type="button"
          onClick={() => onSelect(Math.max(0, activeIndex - 1))}
          disabled={activeIndex === 0}
          aria-label="Previous station"
          className="flex h-7 w-8 cursor-pointer items-center justify-center rounded-md border border-white/14 bg-black/45 text-zinc-300 backdrop-blur-md disabled:opacity-30"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onSelect(Math.min(STATIONS.length - 1, activeIndex + 1))}
          disabled={activeIndex === STATIONS.length - 1}
          aria-label="Next station"
          className="flex h-7 w-8 cursor-pointer items-center justify-center rounded-md border border-white/14 bg-black/45 text-zinc-300 backdrop-blur-md disabled:opacity-30"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </nav>
    </>
  );
}
