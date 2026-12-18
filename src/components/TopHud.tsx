import { PROFILE, type StationMeta } from '../data/portfolio';

interface TopHudProps {
  station: StationMeta;
  soundOn: boolean;
  onToggleSound: () => void;
  onGoHome: () => void;
  onOpenArchive: (tab: 'works' | 'cv') => void;
}

export function TopHud({
  station,
  soundOn,
  onToggleSound,
  onGoHome,
  onOpenArchive,
}: TopHudProps) {
  return (
    <header className="pointer-events-none fixed top-0 right-0 left-0 z-30 flex items-center justify-between px-5 py-4 sm:px-10 sm:py-6 md:grid md:grid-cols-3">
      {/* Left: Minimal logo (+ name on desktop only) */}
      <div className="flex items-center justify-start">
        <button
          type="button"
          onClick={onGoHome}
          className="pointer-events-auto group inline-flex cursor-pointer items-center gap-2.5 text-left opacity-90 transition hover:opacity-100"
          aria-label="Return to Origin station"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] backdrop-blur-md md:h-7 md:w-7 md:rounded-md">
            <img
              src={PROFILE.logoUrl}
              alt="LA"
              className="h-3.5 w-3.5 object-contain"
            />
          </span>
          <span className="font-title hidden text-sm font-medium tracking-[-0.01em] text-white md:inline">
            Louis Ansal
          </span>
        </button>
      </div>

      {/* Center: Station counter (hidden on mobile) */}
      <div className="hidden items-center justify-center text-xs tracking-[0.08em] md:flex">
        <span className="font-medium text-white">{station.code}</span>
        <span className="mx-1.5 text-zinc-600">/</span>
        <span className="text-zinc-500">06</span>
      </div>

      {/* Right: Mobile order = [Audio] [Works] [CV] | Desktop order = [Works] [CV] [Audio] */}
      <div className="pointer-events-auto flex items-center justify-end gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundOn ? 'Mute ambient sound' : 'Enable ambient sound'}
          aria-pressed={soundOn}
          className="order-first inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-white/14 bg-white/[0.04] px-2.5 text-xs backdrop-blur-md transition hover:border-white/35 hover:bg-white/[0.1] md:order-last md:h-auto md:border-transparent md:bg-transparent md:px-2 md:py-1.5 md:backdrop-blur-none md:hover:border-white/12 md:hover:bg-white/[0.04]"
        >
          <span className="flex h-2.5 items-end gap-[2px]">
            {[0, 160, 300, 440].map((delay, i) => (
              <span
                key={i}
                className={`w-[1.5px] rounded-xs bg-white/85 ${
                  soundOn ? 'eq-bar h-full' : 'h-[2px] opacity-45'
                }`}
                style={soundOn ? { animationDelay: `${delay}ms` } : undefined}
              />
            ))}
          </span>
          <span className="hidden text-xs text-white md:inline">Sound</span>
          <span className="hidden text-xs text-zinc-500 md:inline">
            {soundOn ? 'on' : 'off'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onOpenArchive('works')}
          className="cursor-pointer rounded-lg border border-white/14 bg-white/[0.04] px-3 py-1.5 text-[11px] font-normal text-zinc-300 backdrop-blur-md transition hover:border-white/35 hover:bg-white/[0.1] hover:text-white"
        >
          Works
        </button>

        <button
          type="button"
          onClick={() => onOpenArchive('cv')}
          className="cursor-pointer rounded-lg border border-white/14 bg-white/[0.04] px-3 py-1.5 text-[11px] font-normal text-zinc-300 backdrop-blur-md transition hover:border-white/35 hover:bg-white/[0.1] hover:text-white"
        >
          CV
        </button>
      </div>
    </header>
  );
}
