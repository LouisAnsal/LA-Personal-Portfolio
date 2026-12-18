import { useCallback, useEffect, useRef, useState } from 'react';
import { STATIONS, type StationMeta, type WorkItem } from './data/portfolio';
import { PortfolioWorld } from './engine/PortfolioWorld';
import { AmbientSoundscape } from './audio/soundscape';
import { Preloader } from './components/Preloader';
import { TopHud } from './components/TopHud';
import { StationRail } from './components/StationRail';
import { StationBriefing } from './components/StationBriefing';
import { StationDrawer, type ArchiveTab } from './components/StationDrawer';
import { VideoModal } from './components/VideoModal';
import { CustomCursor } from './components/CustomCursor';

export function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<PortfolioWorld | null>(null);
  const soundRef = useRef<AmbientSoundscape | null>(null);
  const targetStationRef = useRef(0);
  const resumeSoundAfterVideoRef = useRef(false);

  // Discrete 1-scroll = 1-station gesture tracking (handles both mouse wheel & Mac trackpad inertia)
  const wheelLockedRef = useRef(false);
  const lastStepTimeRef = useRef(0);
  const lastStepDirRef = useRef(0);
  const prevAbsDeltaRef = useRef(0);
  const wheelQuietTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchSteppedRef = useRef(false);

  const [entered, setEntered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const [drawerStation, setDrawerStation] = useState<StationMeta | null>(null);
  const [archiveTab, setArchiveTab] = useState<ArchiveTab>('works');
  const [activeWork, setActiveWork] = useState<WorkItem | null>(null);

  const activeStation = STATIONS[activeIndex] ?? STATIONS[0];
  const isOverlayOpen = !entered || drawerStation !== null || activeWork !== null;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const sound = new AmbientSoundscape();
    soundRef.current = sound;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const world = new PortfolioWorld(container, {
      onProgress: (t, idx, _vel, underwater, isDocked) => {
        setProgress(t);
        setActiveIndex((prev) => (prev === idx ? prev : idx));
        sound.setFlightState(underwater, isDocked);
      },
      onSurfaceCross: (goingUnderwater) => {
        sound.playPlunge(goingUnderwater);
      },
      onError: () => setWebglFallback(true),
    });
    world.setReducedMotion(reducedMotion);
    worldRef.current = world;

    let raf = 0;
    const syncAudio = () => {
      if (worldRef.current && soundRef.current) {
        worldRef.current.setAudioLevel(soundRef.current.getEnergy());
      }
      raf = requestAnimationFrame(syncAudio);
    };
    raf = requestAnimationFrame(syncAudio);

    return () => {
      cancelAnimationFrame(raf);
      if (wheelQuietTimerRef.current) window.clearTimeout(wheelQuietTimerRef.current);
      world.dispose();
      sound.dispose();
      worldRef.current = null;
      soundRef.current = null;
    };
  }, []);

  const goToStation = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(STATIONS.length - 1, index));
    targetStationRef.current = clamped;
    worldRef.current?.goToStation(clamped);
    setActiveIndex(clamped);
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      worldRef.current?.setPointer(nx, ny);
    };

    const onWheel = (e: WheelEvent) => {
      if (isOverlayOpen) return;
      e.preventDefault();

      const rawDelta = e.deltaY * (e.deltaMode === 1 ? 28 : 1);
      const absDelta = Math.abs(rawDelta);
      if (absDelta < 4) return;

      const dir = rawDelta > 0 ? 1 : -1;
      const now = performance.now();
      const elapsedSinceStep = now - lastStepTimeRef.current;

      // Reset lock after 160ms of wheel silence (end of mouse click or trackpad gesture)
      if (wheelQuietTimerRef.current) window.clearTimeout(wheelQuietTimerRef.current);
      wheelQuietTimerRef.current = window.setTimeout(() => {
        wheelLockedRef.current = false;
        prevAbsDeltaRef.current = 0;
      }, 160);

      // Detect a fresh intentional flick while previous trackpad inertia is still coasting
      const isFreshFlick =
        elapsedSinceStep > 520 &&
        absDelta > prevAbsDeltaRef.current * 1.55 &&
        absDelta > 18;
      const isDirectionReversal =
        elapsedSinceStep > 220 && dir !== lastStepDirRef.current && absDelta > 14;
      const isLongHold = elapsedSinceStep > 1050 && absDelta > 24;

      if (wheelLockedRef.current && (isFreshFlick || isDirectionReversal || isLongHold)) {
        wheelLockedRef.current = false;
      }

      prevAbsDeltaRef.current = absDelta;

      if (!wheelLockedRef.current && absDelta >= 10) {
        wheelLockedRef.current = true;
        lastStepTimeRef.current = now;
        lastStepDirRef.current = dir;
        const nextIdx = Math.max(
          0,
          Math.min(STATIONS.length - 1, targetStationRef.current + dir)
        );
        if (nextIdx !== targetStationRef.current) {
          goToStation(nextIdx);
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (isOverlayOpen) return;
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
      touchSteppedRef.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isOverlayOpen || touchStartYRef.current === null || touchSteppedRef.current) return;
      const y = e.touches[0]?.clientY ?? touchStartYRef.current;
      const dy = touchStartYRef.current - y;
      if (Math.abs(dy) > 36) {
        touchSteppedRef.current = true;
        const dir = dy > 0 ? 1 : -1;
        goToStation(targetStationRef.current + dir);
      }
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
      touchSteppedRef.current = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isOverlayOpen) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goToStation(targetStationRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToStation(targetStationRef.current - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToStation(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToStation(STATIONS.length - 1);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOverlayOpen, goToStation]);

  const handleEnter = async (withSound: boolean) => {
    setEntered(true);
    if (withSound) {
      await soundRef.current?.enable();
      setSoundOn(true);
    }
  };

  const handleToggleSound = async () => {
    if (!soundRef.current) return;
    if (soundRef.current.isEnabled()) {
      soundRef.current.disable();
      setSoundOn(false);
    } else {
      await soundRef.current.enable();
      setSoundOn(true);
    }
  };

  const handleOpenArchive = (tab: ArchiveTab) => {
    setArchiveTab(tab);
    setDrawerStation(STATIONS[STATIONS.length - 1]);
  };

  const handlePlayWork = (work: WorkItem) => {
    if (soundRef.current?.isEnabled()) {
      resumeSoundAfterVideoRef.current = true;
      soundRef.current.disable();
      setSoundOn(false);
    } else {
      resumeSoundAfterVideoRef.current = false;
    }
    setActiveWork(work);
  };

  const handleCloseWork = async () => {
    setActiveWork(null);
    if (resumeSoundAfterVideoRef.current) {
      resumeSoundAfterVideoRef.current = false;
      await soundRef.current?.enable();
      setSoundOn(true);
    }
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#050509] select-none">
      {/* Three.js WebGL Canvas Mount */}
      <div
        ref={mountRef}
        className="fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Graceful CSS Fallback if WebGL is unavailable */}
      {webglFallback && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 transition-all duration-1000"
          style={{
            background: `radial-gradient(ellipse at 50% 42%, ${activeStation.accentHex}38 0%, ${activeStation.secondaryHex}18 36%, #050509 78%)`,
          }}
        />
      )}

      {/* Subtle vignette & film grain */}
      <div className="ethereal-vignette" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      {/* Top HUD */}
      {entered && (
        <TopHud
          station={activeStation}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          onGoHome={() => {
            setDrawerStation(null);
            goToStation(0);
          }}
          onOpenArchive={handleOpenArchive}
        />
      )}

      {/* Open Left/Right Station Title Layout (no floating card box) */}
      <StationBriefing
        station={activeStation}
        hidden={!entered || drawerStation !== null}
        onExplore={() => {
          if (activeStation.id === 'archive') {
            setArchiveTab('works');
          }
          setDrawerStation(activeStation);
        }}
      />

      {/* Right-Side Station List & Vertical Rail */}
      {entered && (
        <StationRail
          activeIndex={activeIndex}
          progress={progress}
          onSelect={(idx) => {
            setDrawerStation(null);
            goToStation(idx);
          }}
        />
      )}

      {/* Expanded Bento Box Station Drawer */}
      <StationDrawer
        station={drawerStation}
        initialArchiveTab={archiveTab}
        onClose={() => setDrawerStation(null)}
        onPlayWork={handlePlayWork}
        onJumpStation={goToStation}
      />

      {/* Cinema YouTube Video Modal */}
      <VideoModal work={activeWork} onClose={handleCloseWork} />

      {/* Entry Preloader */}
      <Preloader visible={!entered} onEnter={handleEnter} />

      {/* Custom subtle cursor */}
      <CustomCursor />
    </main>
  );
}

export default App;
